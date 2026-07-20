import { useState } from 'react'
import { Navigate, Outlet, useLocation, NavLink, useNavigate } from 'react-router-dom'
import { LogOut, X } from 'lucide-react'
import { Header } from '../components/Header'
import { Sidebar } from '../components/Sidebar'
import { getNavForRole } from '../config/navigation'
import { PwaInstallHint } from '../components/PwaInstallHint'
import { useAuth } from '../context/AuthContext'
import { useResidentPwaShell } from '../hooks/useResidentPwaShell'
import { useResidentWebPush } from '../hooks/useResidentWebPush'

const buildingHomeMeta = {
  title: 'Dashboard',
  subtitle: 'Resumen del edificio, recepción y módulos activos',
}

const receptionHomeMeta = {
  title: 'Recepción',
  subtitle: 'Vista conserjería — visitas, encargos y edificio conectado',
}

const residentHomeMeta = {
  title: 'Mi hogar',
  subtitle: 'Encargos, visitantes, avisos y marketplace de tu edificio',
}

const routeMeta: Record<string, { title: string; subtitle: string }> = {
  '/app': buildingHomeMeta,
  '/app/urbandesk-360': {
    title: 'UrbanDesk 360',
    subtitle: 'KPIs ejecutivos del edificio en una sola vista',
  },
  '/app/residentes': { title: 'Residentes', subtitle: 'Gestión de habitantes y unidades' },
  '/app/administracion': { title: 'Administración', subtitle: 'Gastos comunes, reservas y documentos' },
  '/app/servicios': {
    title: 'Servicios',
    subtitle: 'Consumo eléctrico e hídrico, comparativas y detección de fugas',
  },
  '/app/seguridad': { title: 'Seguridad', subtitle: 'Accesos, cámaras y alertas' },
  '/app/estacionamiento': {
    title: 'Estacionamiento',
    subtitle: 'Plazas, ingreso vehicular y control en recepción',
  },
  '/app/mantenimiento': {
    title: 'Mantenimiento',
    subtitle: 'Reportes de fallas, tickets y seguimiento con proveedores',
  },
  '/app/mis-reclamos': {
    title: 'Mis reclamos',
    subtitle: 'Reclamos, sugerencias y seguimiento con número de caso',
  },
  '/app/reclamos': {
    title: 'Reclamos',
    subtitle: 'Gestión de reclamos y sugerencias de residentes',
  },
  '/app/proveedores': {
    title: 'Proveedores',
    subtitle: 'Directorio de contratistas y servicios del edificio',
  },
  '/app/marketplace': { title: 'Marketplace', subtitle: 'Comercio interno de la comunidad' },
  '/app/automatizacion': { title: 'Automatización', subtitle: 'Dispositivos y escenas inteligentes' },
  '/app/comunidad': { title: 'Comunidad Digital', subtitle: 'Avisos, eventos y comunicación' },
  '/app/configuracion': { title: 'Configuración', subtitle: 'Perfil, preferencias y seguridad' },
  '/app/mis-pagos': { title: 'Mis pagos', subtitle: 'Gastos comunes de tu unidad' },
  '/app/mis-reservas': { title: 'Mis reservas', subtitle: 'Espacios comunes del edificio' },
  '/app/documentos': { title: 'Documentos', subtitle: 'Reglamentos y actas oficiales' },
  '/app/reception-scan': {
    title: 'Pase de visita',
    subtitle: 'Validar QR o código enviado por el residente',
  },
  '/app/nueva-visita': {
    title: 'Registrar visita',
    subtitle: 'Enlace temporal para tu visitante',
  },
}

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  useResidentPwaShell()
  useResidentWebPush()

  if (user?.role === 'platform') {
    return <Navigate to="/app/platform" replace />
  }

  const navigate = useNavigate()
  const homeMeta =
    user?.role === 'resident'
      ? residentHomeMeta
      : user?.role === 'reception'
        ? receptionHomeMeta
        : buildingHomeMeta
  const meta =
    pathname === '/app' ? homeMeta : routeMeta[pathname] ?? homeMeta
  const fullBleed = pathname === '/app/nueva-visita'
  const mobileNav = user ? getNavForRole(user.role) : []

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 glass-panel m-2 p-4 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <span className="font-bold text-lg text-domo-black dark:text-domo-softwhite">URBANDESK</span>
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Cerrar">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="space-y-1 flex-1">
              {mobileNav.map(({ to, icon: Icon, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end ?? to === '/app'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                      isActive
                        ? 'bg-domo-cobalt text-white'
                        : 'text-domo-deepblue/80 hover:text-domo-deepblue hover:bg-domo-cobalt/10 dark:text-domo-softwhite/75 dark:hover:text-domo-softwhite dark:hover:bg-white/8'
                    }`
                  }
                >
                  <Icon className="w-5 h-5" />
                  {label}
                </NavLink>
              ))}
            </nav>
            <button type="button" onClick={handleLogout} className="flex items-center gap-2 px-3 py-2.5 text-sm text-domo-deepblue/70 dark:text-domo-softwhite/70 hover:text-red-500">
              <LogOut className="w-4 h-4" />
              Cerrar sesión
            </button>
          </aside>
        </div>
      )}
      <main className={`flex-1 flex flex-col min-w-0 ${fullBleed ? 'p-0' : 'p-4 lg:p-6 lg:pl-2'}`}>
        {!fullBleed && (
          <Header title={meta.title} subtitle={meta.subtitle} onMenuClick={() => setMobileOpen(true)} />
        )}
        <div className={fullBleed ? 'flex-1 flex flex-col min-h-0' : 'flex-1 animate-fade-in'}>
          <Outlet />
        </div>
      </main>
      <PwaInstallHint />
    </div>
  )
}
