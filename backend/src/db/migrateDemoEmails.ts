import type { Pool } from 'pg'

/** Alinea emails demo antiguos con la UI y la documentación actual. */
export async function migrateDemoEmails(pool: Pool): Promise<void> {
  const { rowCount } = await pool.query(
    `UPDATE users SET email = 'super@URBANDESK.cl'
     WHERE LOWER(email) = 'super@domodesk.cl'`
  )
  if ((rowCount ?? 0) > 0) {
    console.log('[db] Email plataforma actualizado: super@domodesk.cl → super@URBANDESK.cl')
  }
}
