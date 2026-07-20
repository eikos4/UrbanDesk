import { pool } from '../src/config/db.js'
import { migrateDemoEmails } from '../src/db/migrateDemoEmails.js'

await migrateDemoEmails(pool)
await pool.end()
