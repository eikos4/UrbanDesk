/**
 * Crea usuario y base domodesk en PostgreSQL local (sin Docker).
 * Requiere PG_ADMIN_URL en backend/.env, ej.:
 * PG_ADMIN_URL=postgresql://postgres:TU_CLAVE@localhost:5432/postgres
 */
import 'dotenv/config'
import pg from 'pg'

const ADMIN_URL =
  process.env.PG_ADMIN_URL ||
  process.env.DATABASE_URL?.replace(/\/domodesk.*$/, '/postgres')

const DB_USER = 'domodesk'
const DB_PASS = 'domodesk'
const DB_NAME = 'domodesk'

async function main() {
  if (!ADMIN_URL) {
    console.error('[setup] Define PG_ADMIN_URL en backend/.env')
    console.error('  Ejemplo: PG_ADMIN_URL=postgresql://postgres:tu_clave@localhost:5432/postgres')
    process.exit(1)
  }

  const admin = new pg.Client({ connectionString: ADMIN_URL })
  await admin.connect()
  console.log('[setup] Conectado como administrador')

  const userExists = await admin.query(`SELECT 1 FROM pg_roles WHERE rolname = $1`, [DB_USER])
  if (userExists.rowCount === 0) {
    await admin.query(`CREATE USER ${DB_USER} WITH PASSWORD '${DB_PASS}'`)
    console.log(`[setup] Usuario "${DB_USER}" creado`)
  } else {
    console.log(`[setup] Usuario "${DB_USER}" ya existe`)
  }

  const dbExists = await admin.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [DB_NAME])
  if (dbExists.rowCount === 0) {
    await admin.query(`CREATE DATABASE ${DB_NAME} OWNER ${DB_USER}`)
    console.log(`[setup] Base de datos "${DB_NAME}" creada`)
  } else {
    console.log(`[setup] Base de datos "${DB_NAME}" ya existe`)
  }

  await admin.query(`GRANT ALL PRIVILEGES ON DATABASE ${DB_NAME} TO ${DB_USER}`)
  await admin.end()

  console.log('[setup] Listo. Ejecuta: npm run db:init')
  console.log(`[setup] DATABASE_URL=postgresql://${DB_USER}:${DB_PASS}@localhost:5432/${DB_NAME}`)
}

main().catch((err) => {
  console.error('[setup] Error:', err instanceof Error ? err.message : err)
  console.error('[setup] Verifica PG_ADMIN_URL (usuario postgres y contraseña correctos)')
  process.exit(1)
})
