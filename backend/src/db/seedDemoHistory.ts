import bcrypt from 'bcryptjs'
import type { Pool } from 'pg'

const BUILDING_ID = 'bld-001'
const DEMO_PASSWORD = 'demo123'

type ResidentRow = {
  id: string
  unitId: string | null
  name: string
}

function daysAgo(days: number, hour = 10, minute = 0): Date {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(hour, minute, 0, 0)
  return d
}

function addHours(base: Date, hours: number): Date {
  return new Date(base.getTime() + hours * 60 * 60 * 1000)
}

function pick<T>(arr: readonly T[], index: number): T {
  return arr[index % arr.length]
}

async function ensureResidentPopulation(pool: Pool): Promise<void> {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10)
  const residentTemplates = [
    { unitId: 'unit-101', number: '101', name: 'Camila Torres', email: 'camila.101@urbandesk.cl' },
    { unitId: 'unit-102', number: '102', name: 'Javier Muñoz', email: 'javier.102@urbandesk.cl' },
    { unitId: 'unit-103', number: '103', name: 'Daniela Rivas', email: 'daniela.103@urbandesk.cl' },
    { unitId: 'unit-104', number: '104', name: 'Tomás Herrera', email: 'tomas.104@urbandesk.cl' },
    { unitId: 'unit-105', number: '105', name: 'Valentina Soto', email: 'valentina.105@urbandesk.cl' },
    { unitId: 'unit-106', number: '106', name: 'Nicolás Pérez', email: 'nicolas.106@urbandesk.cl' },
    { unitId: 'unit-107', number: '107', name: 'Josefa Castro', email: 'josefa.107@urbandesk.cl' },
    { unitId: 'unit-108', number: '108', name: 'Felipe Contreras', email: 'felipe.108@urbandesk.cl' },
    { unitId: 'unit-109', number: '109', name: 'Antonia Vidal', email: 'antonia.109@urbandesk.cl' },
    { unitId: 'unit-110', number: '110', name: 'Sebastián Fuentes', email: 'sebastian.110@urbandesk.cl' },
  ] as const

  for (const [i, tpl] of residentTemplates.entries()) {
    await pool.query(
      `INSERT INTO units (id, building_id, number, floor)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (building_id, number) DO NOTHING`,
      [tpl.unitId, BUILDING_ID, tpl.number, 1]
    )

    await pool.query(
      `INSERT INTO users (
         email, password_hash, name, role, building_id, unit_id, phone, emergency_contact, vehicle_plate, created_at
       ) VALUES ($1, $2, $3, 'resident', $4, $5, $6, $7, $8, $9)
       ON CONFLICT (email) DO NOTHING`,
      [
        tpl.email,
        passwordHash,
        tpl.name,
        BUILDING_ID,
        tpl.unitId,
        `+56 9 ${7000 + i}${1000 + i}`,
        'Conserjería Torre Norte',
        i % 2 === 0 ? `HST${100 + i}` : '',
        daysAgo(59 - i * 3, 9, 15),
      ]
    )
  }
}

async function getResidents(pool: Pool): Promise<ResidentRow[]> {
  const { rows } = await pool.query<ResidentRow>(
    `SELECT id, unit_id::text AS "unitId", name
     FROM users
     WHERE building_id = $1
       AND role = 'resident'
       AND unit_id IS NOT NULL
     ORDER BY created_at ASC`,
    [BUILDING_ID]
  )
  return rows
}

async function seedHistoricalComplaints(pool: Pool, residents: ResidentRow[]): Promise<void> {
  const complaintCategories = [
    'noise',
    'neighbor',
    'common_areas',
    'administration',
    'security',
    'parking',
    'cleaning',
    'fees',
    'other',
  ] as const
  const statuses = ['closed', 'resolved', 'in_progress', 'open', 'waiting_vendor'] as const
  const priorities = ['low', 'medium', 'high'] as const
  const kinds = ['complaint', 'suggestion', 'complaint', 'praise'] as const

  for (let i = 1; i <= 24; i += 1) {
    const id = `hist-cmp-${String(i).padStart(3, '0')}`
    const createdAt = daysAgo(61 - i * 2, 11, 30)
    const status = pick(statuses, i)
    const priority = pick(priorities, i)
    const ticketKind = pick(kinds, i)
    const category = pick(complaintCategories, i)
    const resident = pick(residents, i)
    const dueAt = addHours(createdAt, priority === 'high' ? 48 : priority === 'medium' ? 96 : 168)
    const warningAt = addHours(createdAt, priority === 'high' ? 36 : priority === 'medium' ? 72 : 134)
    const resolvedAt = status === 'resolved' || status === 'closed' ? addHours(createdAt, 30) : null
    const closedAt = status === 'closed' ? addHours(createdAt, 54) : null

    await pool.query(
      `INSERT INTO maintenance_tickets (
         id, building_id, reporter_id, unit_id, title, description, category, priority, status,
         ticket_kind, complaint_category, reference_code, area_type, location_detail,
         due_at, sla_warning_at, admin_response, resolved_at, closed_at, created_at, updated_at
       ) VALUES (
         $1, $2, $3, $4, $5, $6, 'other', $7, $8, $9, $10, $11, 'common', $12, $13, $14, $15, $16, $17, $18, $19
       )
       ON CONFLICT (id) DO NOTHING`,
      [
        id,
        BUILDING_ID,
        resident.id,
        resident.unitId,
        `${ticketKind === 'suggestion' ? 'Sugerencia' : ticketKind === 'praise' ? 'Felicitación' : 'Reclamo'} #${i}`,
        `Caso demo histórico ${i} para tablero de seguimiento y trazabilidad.`,
        priority,
        status,
        ticketKind,
        category,
        `RC-26${String(300 + i).padStart(3, '0')}`,
        `Zona común bloque ${((i - 1) % 4) + 1}`,
        dueAt,
        warningAt,
        status === 'open' ? '' : 'Caso gestionado por administración en flujo demo.',
        resolvedAt,
        closedAt,
        createdAt,
        addHours(createdAt, 2),
      ]
    )
  }
}

async function seedHistoricalVisits(pool: Pool, residents: ResidentRow[]): Promise<void> {
  const visitNames = [
    'Servicio técnico',
    'Familiar',
    'Delivery',
    'Visita comercial',
    'Tutor particular',
    'Gasfiter',
    'Electricista',
    'Guardia externo',
  ]

  for (let i = 1; i <= 36; i += 1) {
    const id = `hist-vis-${String(i).padStart(3, '0')}`
    const expectedAt = daysAgo(60 - i, 9 + (i % 9), i % 2 === 0 ? 0 : 30)
    const status =
      i % 8 === 0
        ? 'denied'
        : i >= 33
          ? 'expected'
          : i % 5 === 0
            ? 'checked_in'
            : 'checked_out'
    const checkedInAt =
      status === 'checked_in' || status === 'checked_out' ? addHours(expectedAt, 0.1) : null
    const checkedOutAt = status === 'checked_out' ? addHours(expectedAt, 1.2) : null
    const resident = pick(residents, i)

    await pool.query(
      `INSERT INTO visit_requests (
         id, building_id, host_resident_id, unit_id, visitor_name, document_id, vehicle_plate,
         expected_at, status, checked_in_at, checked_out_at, notes, created_at
       ) VALUES (
         $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13
       )
       ON CONFLICT (id) DO NOTHING`,
      [
        id,
        BUILDING_ID,
        resident.id,
        resident.unitId,
        `${pick(visitNames, i)} ${i}`,
        '',
        i % 3 === 0 ? `HZ${100 + i}` : '',
        expectedAt,
        status,
        checkedInAt,
        checkedOutAt,
        `Registro histórico demo para ${resident.name}`,
        addHours(expectedAt, -4),
      ]
    )
  }
}

async function seedHistoricalParcels(pool: Pool, residents: ResidentRow[]): Promise<void> {
  const carriers = ['Chilexpress', 'Bluexpress', 'Starken', 'MercadoLibre', 'Falabella']

  for (let i = 1; i <= 28; i += 1) {
    const id = `hist-pkg-${String(i).padStart(3, '0')}`
    const createdAt = daysAgo(58 - i * 2, 14, i % 2 === 0 ? 0 : 30)
    const status = i % 6 === 0 ? 'pending' : i % 3 === 0 ? 'notified' : 'picked_up'
    const notifiedAt = status === 'notified' || status === 'picked_up' ? addHours(createdAt, 4) : null
    const pickedUpAt = status === 'picked_up' ? addHours(createdAt, 28) : null
    const resident = pick(residents, i)

    await pool.query(
      `INSERT INTO parcel_deliveries (
         id, building_id, unit_id, resident_id, carrier, description, tracking_code, status,
         received_by_name, notified_at, picked_up_at, created_at
       ) VALUES (
         $1, $2, $3, $4, $5, $6, $7, $8, 'Portería', $9, $10, $11
       )
       ON CONFLICT (id) DO NOTHING`,
      [
        id,
        BUILDING_ID,
        resident.unitId,
        resident.id,
        pick(carriers, i),
        `Encomienda demo #${i}`,
        `TRK-HIST-${i}`,
        status,
        notifiedAt,
        pickedUpAt,
        createdAt,
      ]
    )

    if (status !== 'picked_up') {
      await pool.query(
        `INSERT INTO resident_notifications (
           id, building_id, resident_id, kind, title, message, ref_id, read, created_at
         ) VALUES (
           $1, $2, $3, 'parcel', 'Encargo en conserjería',
           $4, $5, $6, $7
         )
         ON CONFLICT (id) DO NOTHING`,
        [
          `hist-ntf-${String(i).padStart(3, '0')}`,
          BUILDING_ID,
          resident.id,
          `Tienes un encargo ${status === 'pending' ? 'pendiente de aviso' : 'listo para retiro'} (${pick(carriers, i)}).`,
          id,
          i % 4 === 0,
          addHours(createdAt, 5),
        ]
      )
    }
  }
}

const DEMO_HISTORY_MIGRATION = 'demo_history_seed_v1'

export async function seedDemoHistory(pool: Pool): Promise<void> {
  const applied = await pool.query(
    `SELECT 1 FROM schema_migrations WHERE id = $1`,
    [DEMO_HISTORY_MIGRATION]
  )
  if ((applied.rowCount ?? 0) > 0) {
    return
  }

  const { rows: periodRows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM expense_periods
     WHERE building_id = $1 AND id LIKE 'exp-%-gc'`,
    [BUILDING_ID]
  )
  if (Number(periodRows[0]?.count ?? 0) >= 3) {
    await pool.query(`INSERT INTO schema_migrations (id) VALUES ($1) ON CONFLICT (id) DO NOTHING`, [
      DEMO_HISTORY_MIGRATION,
    ])
    return
  }

  console.log('[db] Seed histórico demo (últimos 2 meses)...')
  await ensureResidentPopulation(pool)
  const residents = await getResidents(pool)
  if (residents.length === 0) return

  const unitsRes = await pool.query<{ id: string }>(
    `SELECT id FROM units WHERE building_id = $1 ORDER BY number`,
    [BUILDING_ID]
  )
  const unitIds = unitsRes.rows.map((u) => u.id)

  const monthStart = (offset: number) => {
    const d = new Date()
    d.setDate(1)
    d.setMonth(d.getMonth() - offset)
    d.setHours(0, 0, 0, 0)
    return d
  }
  const toDate = (d: Date) => d.toISOString().slice(0, 10)
  const monthCode = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`
  const monthText = (d: Date) =>
    d.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' }).replace('.', '')

  const maria = residents.find((r) => r.name === 'María González')

  for (let m = 0; m < 3; m += 1) {
    const baseDate = monthStart(m)
    const code = monthCode(baseDate)
    const due = new Date(baseDate)
    due.setDate(14)

    const periods = [
      {
        id: `exp-${code}-gc`,
        label: `Gastos comunes ${monthText(baseDate)}`,
        amount: 92000 + m * 3000,
        notes: 'Administración, conserjería, limpieza y operación general',
      },
      {
        id: `exp-${code}-agua`,
        label: `Agua ${monthText(baseDate)}`,
        amount: 18500 + m * 1200,
        notes: 'Prorrateo consumo de agua potable y áreas comunes',
      },
      {
        id: `exp-${code}-luz`,
        label: `Luz ${monthText(baseDate)}`,
        amount: 26500 + m * 1800,
        notes: 'Prorrateo energía eléctrica y alumbrado común',
      },
    ]

    for (const p of periods) {
      await pool.query(
        `INSERT INTO expense_periods (id, building_id, label, period_month, due_date, amount_per_unit, notes, created_at)
         VALUES ($1, $2, $3, $4::date, $5::date, $6, $7, $8)
         ON CONFLICT (id) DO NOTHING`,
        [p.id, BUILDING_ID, p.label, toDate(baseDate), toDate(due), p.amount, p.notes, daysAgo(60 - m * 30, 8, 0)]
      )

      for (const unitId of unitIds) {
        const chargeId = `chg-${p.id}-${unitId}`
        const isMaria = maria?.unitId === unitId
        const defaultStatus = m === 0 ? 'pending' : m === 1 ? 'paid' : 'paid'
        const status =
          isMaria && m === 0
            ? p.id.endsWith('-gc')
              ? 'pending'
              : p.id.endsWith('-agua')
                ? 'pending'
                : 'pending'
            : isMaria && m === 2 && p.id.endsWith('-agua')
              ? 'overdue'
              : defaultStatus
        const paidAt = status === 'paid' ? daysAgo(35 - m * 12, 18, 20) : null

        await pool.query(
          `INSERT INTO expense_charges (id, period_id, unit_id, amount, status, paid_at)
           VALUES ($1, $2, $3, $4, $5::expense_charge_status, $6)
           ON CONFLICT (id) DO NOTHING`,
          [chargeId, p.id, unitId, p.amount, status, paidAt]
        )
      }
    }
  }

  await seedHistoricalComplaints(pool, residents)
  await seedHistoricalVisits(pool, residents)
  await seedHistoricalParcels(pool, residents)

  await pool.query(`INSERT INTO schema_migrations (id) VALUES ($1) ON CONFLICT (id) DO NOTHING`, [
    DEMO_HISTORY_MIGRATION,
  ])
  console.log('[db] Seed histórico demo listo')
}
