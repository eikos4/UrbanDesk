import cors from 'cors'
import express from 'express'
import { checkDatabase } from './config/db.js'
import { errorHandler } from './middleware/errorHandler.js'
import authRoutes from './modules/auth/routes.js'
import dashboardRoutes from './modules/dashboard/routes.js'
import modulesRoutes from './modules/modules/routes.js'
import platformRoutes from './modules/platform/routes.js'
import administrationRoutes from './modules/administration/routes.js'
import residentsRoutes from './modules/residents/routes.js'
import automationRoutes from './modules/automation/routes.js'
import communityRoutes from './modules/community/routes.js'
import marketplaceRoutes from './modules/marketplace/routes.js'
import securityRoutes from './modules/security/routes.js'
import receptionRoutes from './modules/reception/routes.js'
import residentRoutes from './modules/resident/routes.js'
import unitsRoutes from './modules/units/routes.js'
import settingsRoutes from './modules/settings/routes.js'
import parkingRoutes from './modules/parking/routes.js'
import maintenanceRoutes from './modules/maintenance/routes.js'
import complaintsRoutes from './modules/complaints/routes.js'
import vendorsRoutes from './modules/vendors/routes.js'
import reportsRoutes from './modules/reports/routes.js'
import utilitiesRoutes from './modules/utilities/routes.js'

export function createApp() {
  const app = express()

  app.use(cors())
  app.use(express.json())

  app.get('/api/health', async (_req, res) => {
    const dbConnected = await checkDatabase()
    res.json({
      status: 'ok',
      service: 'DomoDesk API',
      version: '0.9.0',
      database: dbConnected ? 'connected' : 'disconnected',
      auth: 'jwt',
      modules: [
        'auth',
        'platform',
        'dashboard',
        'residents',
        'administration',
        'security',
        'marketplace',
        'automation',
        'community',
        'reception',
        'resident',
        'settings',
        'parking',
        'maintenance',
        'vendors',
        'complaints',
        'reports',
        'utilities',
      ],
    })
  })

  app.use('/api/auth', authRoutes)
  app.use('/api/settings', settingsRoutes)
  app.use('/api/platform', platformRoutes)
  app.use('/api/dashboard', dashboardRoutes)
  app.use('/api/modules', modulesRoutes)
  app.use('/api/residents', residentsRoutes)
  app.use('/api/units', unitsRoutes)
  app.use('/api/administration', administrationRoutes)
  app.use('/api/security', securityRoutes)
  app.use('/api/marketplace', marketplaceRoutes)
  app.use('/api/automation', automationRoutes)
  app.use('/api/community', communityRoutes)
  app.use('/api/reception', receptionRoutes)
  app.use('/api/resident', residentRoutes)
  app.use('/api/parking', parkingRoutes)
  app.use('/api/maintenance', maintenanceRoutes)
  app.use('/api/complaints', complaintsRoutes)
  app.use('/api/vendors', vendorsRoutes)
  app.use('/api/reports', reportsRoutes)
  app.use('/api/utilities', utilitiesRoutes)

  app.use(errorHandler)

  return app
}
