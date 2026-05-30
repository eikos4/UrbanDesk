import { initDatabase } from './init.js'

const ok = await initDatabase()
process.exit(ok ? 0 : 1)
