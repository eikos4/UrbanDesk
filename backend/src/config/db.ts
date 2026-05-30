import pg from 'pg'
import { env } from './env.js'

const pool = new pg.Pool({ connectionString: env.databaseUrl })

export async function checkDatabase(): Promise<boolean> {
  try {
    const client = await pool.connect()
    await client.query('SELECT 1')
    client.release()
    return true
  } catch {
    return false
  }
}

export { pool }
