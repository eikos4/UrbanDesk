import { pool } from '../config/db.js'
import type {
  AdministrationStats,
  Amenity,
  BuildingDocument,
  CreateDocumentInput,
  CreateExpensePeriodInput,
  CreateReservationInput,
  ExpenseCharge,
  ExpensePeriod,
  Reservation,
  UpdateReservationInput,
} from '../types/administration.js'

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}`
}

export async function getAdministrationStats(buildingId: string): Promise<AdministrationStats> {
  const { rows } = await pool.query<{
    pending: string
    paid: string
    total_amount: string
    pending_res: string
    docs: string
  }>(
    `SELECT
       (SELECT COUNT(*)::text FROM expense_charges ec
        JOIN expense_periods ep ON ep.id = ec.period_id
        WHERE ep.building_id = $1 AND ec.status = 'pending') AS pending,
       (SELECT COUNT(*)::text FROM expense_charges ec
        JOIN expense_periods ep ON ep.id = ec.period_id
        WHERE ep.building_id = $1 AND ec.status = 'paid') AS paid,
       (SELECT COALESCE(SUM(ec.amount), 0)::text FROM expense_charges ec
        JOIN expense_periods ep ON ep.id = ec.period_id
        WHERE ep.building_id = $1 AND ec.status = 'pending') AS total_amount,
       (SELECT COUNT(*)::text FROM reservations
        WHERE building_id = $1 AND status = 'pending') AS pending_res,
       (SELECT COUNT(*)::text FROM building_documents WHERE building_id = $1) AS docs`,
    [buildingId]
  )
  const r = rows[0]
  return {
    pendingCharges: Number(r?.pending ?? 0),
    paidCharges: Number(r?.paid ?? 0),
    totalChargesAmount: Number(r?.total_amount ?? 0),
    pendingReservations: Number(r?.pending_res ?? 0),
    documentsCount: Number(r?.docs ?? 0),
  }
}

export async function listExpensePeriods(buildingId: string): Promise<ExpensePeriod[]> {
  const { rows } = await pool.query(
    `SELECT ep.id, ep.label, ep.period_month::text AS "periodMonth",
            ep.due_date::text AS "dueDate", ep.amount_per_unit AS "amountPerUnit",
            COALESCE(ep.notes, '') AS notes, ep.created_at::date::text AS "createdAt",
            COUNT(ec.id)::int AS "chargesTotal",
            COUNT(ec.id) FILTER (WHERE ec.status = 'paid')::int AS "chargesPaid"
     FROM expense_periods ep
     LEFT JOIN expense_charges ec ON ec.period_id = ep.id
     WHERE ep.building_id = $1
     GROUP BY ep.id
     ORDER BY ep.period_month DESC`,
    [buildingId]
  )
  return rows
}

export async function listExpenseCharges(
  buildingId: string,
  periodId: string
): Promise<ExpenseCharge[]> {
  const { rows } = await pool.query(
    `SELECT ec.id, ec.period_id AS "periodId", ec.unit_id AS "unitId",
            u.number AS "unitNumber", ec.amount, ec.status,
            ec.paid_at::text AS "paidAt"
     FROM expense_charges ec
     JOIN expense_periods ep ON ep.id = ec.period_id
     JOIN units u ON u.id = ec.unit_id
     WHERE ep.building_id = $1 AND ec.period_id = $2
     ORDER BY u.number`,
    [buildingId, periodId]
  )
  return rows
}

export async function createExpensePeriod(
  buildingId: string,
  input: CreateExpensePeriodInput
): Promise<ExpensePeriod> {
  const id = nextId('exp')
  await pool.query(
    `INSERT INTO expense_periods (id, building_id, label, period_month, due_date, amount_per_unit, notes)
     VALUES ($1, $2, $3, $4::date, $5::date, $6, $7)`,
    [
      id,
      buildingId,
      input.label,
      input.periodMonth,
      input.dueDate,
      input.amountPerUnit,
      input.notes ?? '',
    ]
  )

  const units = await pool.query<{ id: string }>(
    `SELECT id FROM units WHERE building_id = $1`,
    [buildingId]
  )
  for (const unit of units.rows) {
    await pool.query(
      `INSERT INTO expense_charges (id, period_id, unit_id, amount, status)
       VALUES ($1, $2, $3, $4, 'pending')`,
      [nextId('chg'), id, unit.id, input.amountPerUnit]
    )
  }

  const periods = await listExpensePeriods(buildingId)
  return periods.find((p) => p.id === id)!
}

export async function markChargePaid(
  buildingId: string,
  chargeId: string,
  actor?: { userId: string; name: string }
): Promise<ExpenseCharge | null> {
  const { rows } = await pool.query(
    `UPDATE expense_charges ec SET status = 'paid', paid_at = NOW()
     FROM expense_periods ep
     WHERE ec.id = $1 AND ec.period_id = ep.id AND ep.building_id = $2
     RETURNING ec.id, ec.period_id AS "periodId", ec.unit_id AS "unitId",
               ec.amount, ec.status, ec.paid_at::text AS "paidAt", ep.label AS "periodLabel"`,
    [chargeId, buildingId]
  )
  if (!rows[0]) return null
  const unit = await pool.query(`SELECT number FROM units WHERE id = $1`, [rows[0].unitId])
  const unitNumber = unit.rows[0]?.number ?? ''
  if (actor) {
    const { writeSecurityLog } = await import('./securityService.js')
    await writeSecurityLog(
      buildingId,
      'payment',
      `Cargo marcado pagado: ${rows[0].periodLabel ?? 'periodo'} · Depto ${unitNumber} · ${rows[0].amount}`,
      actor.userId,
      actor.name
    )
  }
  return { ...rows[0], unitNumber }
}

export async function listAmenities(buildingId: string): Promise<Amenity[]> {
  const { rows } = await pool.query(
    `SELECT id, name, kind, active FROM amenities
     WHERE building_id = $1 AND active = TRUE ORDER BY name`,
    [buildingId]
  )
  return rows
}

export async function listReservations(buildingId: string): Promise<Reservation[]> {
  const { rows } = await pool.query(
    `SELECT r.id, r.amenity_id AS "amenityId", a.name AS "amenityName",
            r.resident_id::text AS "residentId", u.name AS "residentName",
            un.number AS "unitNumber", r.starts_at::text AS "startsAt",
            r.ends_at::text AS "endsAt", r.status, COALESCE(r.notes, '') AS notes,
            r.created_at::date::text AS "createdAt"
     FROM reservations r
     JOIN amenities a ON a.id = r.amenity_id
     LEFT JOIN users u ON u.id = r.resident_id
     LEFT JOIN units un ON un.id = r.unit_id
     WHERE r.building_id = $1
     ORDER BY r.starts_at DESC`,
    [buildingId]
  )
  return rows
}

export async function createReservation(
  buildingId: string,
  input: CreateReservationInput
): Promise<Reservation> {
  const amenity = await pool.query(
    `SELECT id FROM amenities WHERE id = $1 AND building_id = $2 AND active = TRUE`,
    [input.amenityId, buildingId]
  )
  if (!amenity.rowCount) throw new Error('Espacio no válido')

  let residentId: string | null = input.residentId ?? null
  let unitId: string | null = null
  if (residentId) {
    const res = await pool.query(
      `SELECT id, unit_id FROM users WHERE id = $1 AND building_id = $2 AND role = 'resident'`,
      [residentId, buildingId]
    )
    if (!res.rowCount) throw new Error('Residente no válido')
    unitId = res.rows[0].unit_id
  }

  const overlap = await pool.query(
    `SELECT id FROM reservations
     WHERE building_id = $1 AND amenity_id = $2 AND status != 'cancelled'
       AND starts_at < $4::timestamptz AND ends_at > $3::timestamptz`,
    [buildingId, input.amenityId, input.startsAt, input.endsAt]
  )
  if (overlap.rowCount && overlap.rowCount > 0) {
    throw new Error('El espacio ya está reservado en ese horario')
  }

  const id = nextId('res')
  await pool.query(
    `INSERT INTO reservations (id, building_id, amenity_id, resident_id, unit_id, starts_at, ends_at, status, notes)
     VALUES ($1, $2, $3, $4, $5, $6::timestamptz, $7::timestamptz, 'pending', $8)`,
    [id, buildingId, input.amenityId, residentId, unitId, input.startsAt, input.endsAt, input.notes ?? '']
  )

  const list = await listReservations(buildingId)
  return list.find((r) => r.id === id)!
}

export async function updateReservation(
  buildingId: string,
  id: string,
  input: UpdateReservationInput
): Promise<Reservation | null> {
  const fields: string[] = []
  const params: unknown[] = [buildingId, id]

  if (input.status) {
    params.push(input.status)
    fields.push(`status = $${params.length}`)
  }
  if (input.notes !== undefined) {
    params.push(input.notes)
    fields.push(`notes = $${params.length}`)
  }
  if (fields.length === 0) {
    const list = await listReservations(buildingId)
    return list.find((r) => r.id === id) ?? null
  }

  await pool.query(
    `UPDATE reservations SET ${fields.join(', ')} WHERE id = $2 AND building_id = $1`,
    params
  )
  const list = await listReservations(buildingId)
  return list.find((r) => r.id === id) ?? null
}

export async function listDocuments(buildingId: string): Promise<BuildingDocument[]> {
  const { rows } = await pool.query(
    `SELECT id, title, category, COALESCE(url, '') AS url, created_at::date::text AS "createdAt"
     FROM building_documents WHERE building_id = $1 ORDER BY created_at DESC`,
    [buildingId]
  )
  return rows
}

export async function createDocument(
  buildingId: string,
  input: CreateDocumentInput
): Promise<BuildingDocument> {
  const id = nextId('doc')
  await pool.query(
    `INSERT INTO building_documents (id, building_id, title, category, url)
     VALUES ($1, $2, $3, $4, $5)`,
    [id, buildingId, input.title, input.category, input.url ?? '']
  )
  const docs = await listDocuments(buildingId)
  return docs.find((d) => d.id === id)!
}

export async function deleteDocument(buildingId: string, id: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    `DELETE FROM building_documents WHERE id = $1 AND building_id = $2`,
    [id, buildingId]
  )
  return (rowCount ?? 0) > 0
}
