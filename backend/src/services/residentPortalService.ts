import { pool } from '../config/db.js'
import type {
  Amenity,
  BuildingDocument,
  CreateReservationInput,
  Reservation,
} from '../types/administration.js'
import type { ResidentExpenseCharge } from '../types/residentHome.js'
import type { AuthScope } from '../types/security.js'
import {
  createReservation,
  listAmenities,
  listDocuments,
  markChargePaid,
} from './administrationService.js'

function assertResident(scope: AuthScope): void {
  if (scope.role !== 'resident') throw new Error('Solo disponible para residentes')
  if (!scope.unitId) throw new Error('Debes tener una unidad asignada')
}

export async function listMyCharges(scope: AuthScope): Promise<ResidentExpenseCharge[]> {
  assertResident(scope)
  const { rows } = await pool.query(
    `SELECT ec.id, ec.period_id AS "periodId", ec.unit_id AS "unitId",
            un.number AS "unitNumber", ec.amount, ec.status,
            ec.paid_at::text AS "paidAt",
            ep.label AS "periodLabel", ep.due_date::text AS "dueDate",
            ep.period_month::text AS "periodMonth"
     FROM expense_charges ec
     JOIN expense_periods ep ON ep.id = ec.period_id
     JOIN units un ON un.id = ec.unit_id
     WHERE ep.building_id = $1 AND ec.unit_id = $2
     ORDER BY ep.period_month DESC`,
    [scope.buildingId, scope.unitId]
  )
  return rows
}

export async function payMyCharge(
  scope: AuthScope,
  chargeId: string
): Promise<ResidentExpenseCharge | null> {
  assertResident(scope)
  const check = await pool.query(
    `SELECT ec.id FROM expense_charges ec
     JOIN expense_periods ep ON ep.id = ec.period_id
     WHERE ec.id = $1 AND ec.unit_id = $2 AND ep.building_id = $3 AND ec.status = 'pending'`,
    [chargeId, scope.unitId, scope.buildingId]
  )
  if (!check.rowCount) throw new Error('Cargo no encontrado o ya pagado')

  const updated = await markChargePaid(scope.buildingId, chargeId, {
    userId: scope.userId,
    name: scope.name,
  })
  if (!updated) return null

  const list = await listMyCharges(scope)
  return list.find((c) => c.id === chargeId) ?? null
}

export async function listMyReservations(scope: AuthScope): Promise<Reservation[]> {
  assertResident(scope)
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
     WHERE r.building_id = $1 AND r.resident_id = $2
     ORDER BY r.starts_at DESC`,
    [scope.buildingId, scope.userId]
  )
  return rows
}

export async function createMyReservation(
  scope: AuthScope,
  input: Omit<CreateReservationInput, 'residentId'>
): Promise<Reservation> {
  assertResident(scope)
  return createReservation(scope.buildingId, {
    ...input,
    residentId: scope.userId,
  })
}

export async function cancelMyReservation(
  scope: AuthScope,
  reservationId: string
): Promise<Reservation | null> {
  assertResident(scope)
  const { rowCount } = await pool.query(
    `UPDATE reservations SET status = 'cancelled'
     WHERE id = $1 AND building_id = $2 AND resident_id = $3 AND status IN ('pending', 'confirmed')`,
    [reservationId, scope.buildingId, scope.userId]
  )
  if (!rowCount) throw new Error('No se pudo cancelar la reserva')
  const list = await listMyReservations(scope)
  return list.find((r) => r.id === reservationId) ?? null
}

export async function listBuildingDocumentsForResident(
  scope: AuthScope
): Promise<BuildingDocument[]> {
  assertResident(scope)
  return listDocuments(scope.buildingId)
}

export async function listBuildingAmenitiesForResident(scope: AuthScope): Promise<Amenity[]> {
  assertResident(scope)
  return listAmenities(scope.buildingId)
}
