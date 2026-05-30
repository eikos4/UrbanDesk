import bcrypt from 'bcryptjs'
import type { Pool } from 'pg'

const RECEPTION_EMAIL = 'recepcion@edificio.cl'
const DEMO_PASSWORD = 'demo123'

/** Crea usuario recepcionista demo si no existe (útil tras seed inicial ya ejecutado) */
export async function seedReceptionUser(pool: Pool): Promise<void> {
  const { rows } = await pool.query<{ id: string }>(
    `SELECT id FROM users WHERE LOWER(email) = LOWER($1)`,
    [RECEPTION_EMAIL]
  )
  if (rows.length > 0) return

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10)
  await pool.query(
    `INSERT INTO users (email, password_hash, name, role, building_id) VALUES
     ($1, $2, 'Alex Morgan', 'reception', 'bld-001')`,
    [RECEPTION_EMAIL, passwordHash]
  )
  console.log('[db] Usuario recepcionista demo creado: recepcion@edificio.cl / demo123')
}

export async function seedReception(pool: Pool): Promise<void> {
  const { rows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM parcel_deliveries WHERE building_id = 'bld-001'`
  )
  if (Number(rows[0]?.count) > 0) return

  console.log('[db] Seed recepción (bld-001)...')

  await pool.query(
    `INSERT INTO parcel_deliveries (id, building_id, unit_id, resident_id, carrier, description, tracking_code, status, received_by_name)
     SELECT 'pkg-1', 'bld-001', u.unit_id, u.id, 'Chilexpress', 'Caja mediana — frágil', 'CLX-882910', 'pending', 'Portería'
     FROM users u WHERE u.email = 'residente@domo.cl'`
  )

  await pool.query(
    `INSERT INTO parcel_deliveries (id, building_id, unit_id, resident_id, carrier, description, tracking_code, status, received_by_name, notified_at)
     SELECT 'pkg-2', 'bld-001', u.unit_id, u.id, 'Amazon', 'Sobre documentos', 'AMZ-4412', 'notified', 'Portería', NOW() - INTERVAL '2 hours'
     FROM users u WHERE u.email = 'vecino1@domo.cl'`
  )

  await pool.query(
    `INSERT INTO security_logs (id, building_id, event_type, message, actor_name) VALUES
     ('log-pkg-1', 'bld-001', 'parcel', 'Encargo recibido (Chilexpress) para María González → Depto 402', 'Portería'),
     ('log-pkg-2', 'bld-001', 'parcel', 'Notificación enviada a Carlos Pérez (Depto 201) — Amazon', 'Administración Torre Norte')`
  )

  await pool.query(
    `INSERT INTO resident_notifications (id, building_id, resident_id, kind, title, message, ref_id)
     SELECT 'ntf-maria-1', 'bld-001', u.id, 'parcel', 'Encargo en conserjería',
            'Chilexpress: Caja mediana — frágil (Depto 402). Pasa a retirarlo cuando puedas.', 'pkg-1'
     FROM users u WHERE u.email = 'residente@domo.cl'`
  )

  const today = new Date()
  today.setHours(15, 30, 0, 0)

  await pool.query(
    `INSERT INTO visit_requests (id, building_id, host_resident_id, unit_id, visitor_name, document_id, expected_at, status, notes)
     SELECT 'vis-today-1', 'bld-001', u.id, u.unit_id, 'Técnico internet', '9.876.543-2', $1, 'checked_in', 'Movistar — Depto 201'
     FROM users u WHERE u.email = 'vecino1@domo.cl'`,
    [today]
  )

  console.log('[db] Seed recepción listo')
}

/** Notificación demo para residente (si ya existían encargos de un run anterior) */
export async function seedResidentNotifications(pool: Pool): Promise<void> {
  const { rows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM resident_notifications WHERE id = 'ntf-maria-1'`
  )
  if (Number(rows[0]?.count) > 0) return

  const pkg = await pool.query(`SELECT 1 FROM parcel_deliveries WHERE id = 'pkg-1'`)
  if (!pkg.rowCount) return

  await pool.query(
    `INSERT INTO resident_notifications (id, building_id, resident_id, kind, title, message, ref_id)
     SELECT 'ntf-maria-1', 'bld-001', u.id, 'parcel', 'Encargo en conserjería',
            'Chilexpress: Caja mediana — frágil (Depto 402). Pasa a retirarlo cuando puedas.', 'pkg-1'
     FROM users u WHERE u.email = 'residente@domo.cl'`
  )
}
