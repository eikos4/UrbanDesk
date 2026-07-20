import { readFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import { pool } from '../config/db.js'
import { runSeed } from './seed.js'
import { seedAdministration } from './seedAdministration.js'
import { seedSecurity } from './seedSecurity.js'
import { seedMarketplace } from './seedMarketplace.js'
import { seedAutomation } from './seedAutomation.js'
import { seedCommunity } from './seedCommunity.js'
import { seedReception, seedReceptionUser, seedResidentNotifications } from './seedReception.js'
import { seedParking } from './seedParking.js'
import { seedMaintenance } from './seedMaintenance.js'
import { seedComplaints } from './seedComplaints.js'
import { seedDemoHistory } from './seedDemoHistory.js'
import { migrateDemoEmails } from './migrateDemoEmails.js'

const __dirname = dirname(fileURLToPath(import.meta.url))

export async function initDatabase(): Promise<boolean> {
  try {
    const client = await pool.connect()
    const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf-8')
    await client.query(schema)

    const mig = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint0_base'`
    )
    if (mig.rowCount === 0) {
      await client.query(`INSERT INTO schema_migrations (id) VALUES ('sprint0_base')`)
    }

    const sprint2 = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint2_residents'`
    )
    if (sprint2.rowCount === 0) {
      const sql = readFileSync(join(__dirname, 'migrations', 'sprint2_residents.sql'), 'utf-8')
      await client.query(sql)
      await client.query(`INSERT INTO schema_migrations (id) VALUES ('sprint2_residents')`)
      console.log('[db] Migración sprint2_residents aplicada')
    }

    const sprint3 = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint3_administration'`
    )
    if (sprint3.rowCount === 0) {
      const sql = readFileSync(join(__dirname, 'migrations', 'sprint3_administration.sql'), 'utf-8')
      await client.query(sql)
      await client.query(`INSERT INTO schema_migrations (id) VALUES ('sprint3_administration')`)
      console.log('[db] Migración sprint3_administration aplicada')
    }

    const sprint4 = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint4_security'`
    )
    if (sprint4.rowCount === 0) {
      const sql = readFileSync(join(__dirname, 'migrations', 'sprint4_security.sql'), 'utf-8')
      await client.query(sql)
      await client.query(`INSERT INTO schema_migrations (id) VALUES ('sprint4_security')`)
      console.log('[db] Migración sprint4_security aplicada')
    }

    const sprint5 = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint5_marketplace'`
    )
    if (sprint5.rowCount === 0) {
      const sql = readFileSync(join(__dirname, 'migrations', 'sprint5_marketplace.sql'), 'utf-8')
      await client.query(sql)
      await client.query(`INSERT INTO schema_migrations (id) VALUES ('sprint5_marketplace')`)
      console.log('[db] Migración sprint5_marketplace aplicada')
    }

    const sprint6 = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint6_automation'`
    )
    if (sprint6.rowCount === 0) {
      const sql = readFileSync(join(__dirname, 'migrations', 'sprint6_automation.sql'), 'utf-8')
      await client.query(sql)
      await client.query(`INSERT INTO schema_migrations (id) VALUES ('sprint6_automation')`)
      console.log('[db] Migración sprint6_automation aplicada')
    }

    const sprint7 = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint7_community'`
    )
    if (sprint7.rowCount === 0) {
      const sql = readFileSync(join(__dirname, 'migrations', 'sprint7_community.sql'), 'utf-8')
      await client.query(sql)
      await client.query(`INSERT INTO schema_migrations (id) VALUES ('sprint7_community')`)
      console.log('[db] Migración sprint7_community aplicada')
    }

    const sprint8 = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint8_reception'`
    )
    if (sprint8.rowCount === 0) {
      const sql = readFileSync(join(__dirname, 'migrations', 'sprint8_reception.sql'), 'utf-8')
      await client.query(sql)
      await client.query(`INSERT INTO schema_migrations (id) VALUES ('sprint8_reception')`)
      console.log('[db] Migración sprint8_reception aplicada')
    }

    const sprint9 = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint9_reception_role'`
    )
    if (sprint9.rowCount === 0) {
      const sql = readFileSync(join(__dirname, 'migrations', 'sprint9_reception_role.sql'), 'utf-8')
      await client.query(sql)
      await client.query(`INSERT INTO schema_migrations (id) VALUES ('sprint9_reception_role')`)
      console.log('[db] Migración sprint9_reception_role aplicada')
    }

    const sprint10 = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint10_settings'`
    )
    if (sprint10.rowCount === 0) {
      const sql = readFileSync(join(__dirname, 'migrations', 'sprint10_settings.sql'), 'utf-8')
      await client.query(sql)
      await client.query(`INSERT INTO schema_migrations (id) VALUES ('sprint10_settings')`)
      console.log('[db] Migración sprint10_settings aplicada')
    }

    const sprint11 = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint11_parking'`
    )
    if (sprint11.rowCount === 0) {
      const sql = readFileSync(join(__dirname, 'migrations', 'sprint11_parking.sql'), 'utf-8')
      await client.query(sql)
      await client.query(`INSERT INTO schema_migrations (id) VALUES ('sprint11_parking')`)
      console.log('[db] Migración sprint11_parking aplicada')
    }

    const sprint12 = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint12_maintenance_vendors'`
    )
    if (sprint12.rowCount === 0) {
      const sql = readFileSync(
        join(__dirname, 'migrations', 'sprint12_maintenance_vendors.sql'),
        'utf-8'
      )
      await client.query(sql)
      await client.query(
        `INSERT INTO schema_migrations (id) VALUES ('sprint12_maintenance_vendors')`
      )
      console.log('[db] Migración sprint12_maintenance_vendors aplicada')
    }

    const sprint13 = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint13_maintenance_sla_attachments'`
    )
    if (sprint13.rowCount === 0) {
      const sql = readFileSync(
        join(__dirname, 'migrations', 'sprint13_maintenance_sla_attachments.sql'),
        'utf-8'
      )
      await client.query(sql)
      await client.query(
        `INSERT INTO schema_migrations (id) VALUES ('sprint13_maintenance_sla_attachments')`
      )
      console.log('[db] Migración sprint13_maintenance_sla_attachments aplicada')
    }

    const sprint14 = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint14_complaints'`
    )
    if (sprint14.rowCount === 0) {
      const sql = readFileSync(
        join(__dirname, 'migrations', 'sprint14_complaints.sql'),
        'utf-8'
      )
      await client.query(sql)
      await client.query(`INSERT INTO schema_migrations (id) VALUES ('sprint14_complaints')`)
      console.log('[db] Migración sprint14_complaints aplicada')
    }

    const sprint15 = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint15_document_signatures'`
    )
    if (sprint15.rowCount === 0) {
      const sql = readFileSync(
        join(__dirname, 'migrations', 'sprint15_document_signatures.sql'),
        'utf-8'
      )
      await client.query(sql)
      await client.query(
        `INSERT INTO schema_migrations (id) VALUES ('sprint15_document_signatures')`
      )
      console.log('[db] Migración sprint15_document_signatures aplicada')
    }

    const sprint16 = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint16_utilities'`
    )
    if (sprint16.rowCount === 0) {
      const sql = readFileSync(
        join(__dirname, 'migrations', 'sprint16_utilities.sql'),
        'utf-8'
      )
      await client.query(sql)
      await client.query(`INSERT INTO schema_migrations (id) VALUES ('sprint16_utilities')`)
      console.log('[db] Migración sprint16_utilities aplicada')
    }

    const sprint17 = await client.query(
      `SELECT 1 FROM schema_migrations WHERE id = 'sprint17_visit_qr'`
    )
    if (sprint17.rowCount === 0) {
      const sql = readFileSync(join(__dirname, 'migrations', 'sprint17_visit_qr.sql'), 'utf-8')
      await client.query(sql)
      await client.query(`INSERT INTO schema_migrations (id) VALUES ('sprint17_visit_qr')`)
      console.log('[db] Migración sprint17_visit_qr aplicada')
    }

    client.release()
    await migrateDemoEmails(pool)
    await runSeed(pool)
    await seedReceptionUser(pool)
    await seedAdministration(pool)
    await seedSecurity(pool)
    await seedMarketplace(pool)
    await seedAutomation(pool)
    await seedCommunity(pool)
    await seedReception(pool)
    await seedResidentNotifications(pool)
    await seedParking(pool)
    await seedMaintenance(pool)
    await seedComplaints(pool)
    await seedDemoHistory(pool)
    const { seedUtilities } = await import('./seedUtilities.js')
    await seedUtilities(pool)
    return true
  } catch (err) {
    console.error('[db] No se pudo inicializar PostgreSQL:', err instanceof Error ? err.message : err)
    console.error('[db] Sin Docker: revisa SETUP-LOCAL.md — crea la BD con npm run db:setup-local')
    return false
  }
}
