import { createApp } from './app.js'
import { env } from './config/env.js'
import { initDatabase } from './db/init.js'

async function main() {
  const dbReady = await initDatabase()
  if (!dbReady) {
    console.warn('[api] Iniciando sin base de datos — login y datos protegidos fallarán')
  }

  const app = createApp()
  app.listen(env.port, () => {
    console.log(`DomoDesk API running on http://localhost:${env.port}`)
  })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
