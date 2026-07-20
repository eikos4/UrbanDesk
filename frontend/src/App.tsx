import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { AppLayout } from './layouts/AppLayout'
import { PlatformLayout } from './layouts/PlatformLayout'
import { Administration } from './pages/Administration'
import { Automation } from './pages/Automation'
import { Community } from './pages/Community'
import { Dashboard } from './pages/Dashboard'
import { Home } from './pages/Home'
import { Commercial } from './pages/Commercial'
import { Login } from './pages/Login'
import { Marketplace } from './pages/Marketplace'
import { PlatformBuildings } from './pages/platform/PlatformBuildings'
import { PlatformDashboard } from './pages/platform/PlatformDashboard'
import { PlatformMarketplace } from './pages/platform/PlatformMarketplace'
import { PlatformModules } from './pages/platform/PlatformModules'
import { PlatformSettings } from './pages/platform/PlatformSettings'
import { PlatformUsers } from './pages/platform/PlatformUsers'
import { Residents } from './pages/Residents'
import { Security } from './pages/Security'
import { Parking } from './pages/Parking'
import { Maintenance } from './pages/Maintenance'
import { Vendors } from './pages/Vendors'
import { Complaints } from './pages/Complaints'
import { Utilities } from './pages/Utilities'
import { Settings } from './pages/Settings'
import { RegisterVisitPage } from './pages/resident/RegisterVisitPage'
import { ResidentDocuments } from './pages/resident/ResidentDocuments'
import { ResidentPayments } from './pages/resident/ResidentPayments'
import { ResidentReservations } from './pages/resident/ResidentReservations'
import { UrbanDesk360 } from './pages/UrbanDesk360'
import { ReceptionScanPage } from './pages/ReceptionScan'
import { ReceptionScanEntry, VisitPassPublicPage } from './pages/VisitPassPublic'
export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/comercial" element={<Commercial />} />
            <Route path="/login" element={<Login />} />
            <Route path="/pase" element={<VisitPassPublicPage />} />
            <Route path="/app/reception-scan" element={<ReceptionScanEntry />}>
              <Route index element={<ReceptionScanPage />} />
            </Route>

            <Route
              path="/app"
              element={
                <ProtectedRoute>
                  <Outlet />
                </ProtectedRoute>
              }
            >
              <Route
                path="platform"
                element={
                  <ProtectedRoute allowedRoles={['platform']}>
                    <PlatformLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<PlatformDashboard />} />
                <Route path="edificios" element={<PlatformBuildings />} />
                <Route path="usuarios" element={<PlatformUsers />} />
                <Route path="marketplace" element={<PlatformMarketplace />} />
                <Route path="modulos" element={<PlatformModules />} />
                <Route path="configuracion" element={<PlatformSettings />} />
              </Route>

              <Route
                element={
                  <ProtectedRoute allowedRoles={['building', 'reception', 'resident']}>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Dashboard />} />
                <Route
                  path="urbandesk-360"
                  element={
                    <ProtectedRoute allowedRoles={['building']}>
                      <UrbanDesk360 />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="residentes"
                  element={
                    <ProtectedRoute allowedRoles={['building']}>
                      <Residents />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="administracion"
                  element={
                    <ProtectedRoute allowedRoles={['building']}>
                      <Administration />
                    </ProtectedRoute>
                  }
                />
                <Route path="seguridad" element={<Security />} />
                <Route path="estacionamiento" element={<Parking />} />
                <Route path="mantenimiento" element={<Maintenance />} />
                <Route
                  path="mis-reclamos"
                  element={
                    <ProtectedRoute allowedRoles={['resident']}>
                      <Complaints />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="reclamos"
                  element={
                    <ProtectedRoute allowedRoles={['building', 'reception']}>
                      <Complaints />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="proveedores"
                  element={
                    <ProtectedRoute allowedRoles={['building']}>
                      <Vendors />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="servicios"
                  element={
                    <ProtectedRoute allowedRoles={['building', 'reception']}>
                      <Utilities />
                    </ProtectedRoute>
                  }
                />
                <Route path="marketplace" element={<Marketplace />} />
                <Route path="automatizacion" element={<Automation />} />
                <Route path="comunidad" element={<Community />} />
                <Route path="configuracion" element={<Settings />} />
                <Route
                  path="nueva-visita"
                  element={
                    <ProtectedRoute allowedRoles={['resident']}>
                      <RegisterVisitPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="mis-pagos"
                  element={
                    <ProtectedRoute allowedRoles={['resident']}>
                      <ResidentPayments />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="mis-reservas"
                  element={
                    <ProtectedRoute allowedRoles={['resident']}>
                      <ResidentReservations />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="documentos"
                  element={
                    <ProtectedRoute allowedRoles={['resident']}>
                      <ResidentDocuments />
                    </ProtectedRoute>
                  }
                />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
