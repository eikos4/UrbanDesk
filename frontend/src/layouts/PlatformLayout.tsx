import { useState } from 'react'
import { LogOut, X } from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Header } from '../components/Header'
import { Logo } from '../components/Logo'
import { getNavForRole } from '../config/navigation'
import { useAuth } from '../context/AuthContext'

const routeMeta: Record<string, { title: string; subtitle: string }> = {
  '/app/platform': {
    title: 'Vista global',
    subtitle: 'Métricas y estado de toda la plataforma URBANDESK',
  },
  '/app/platform/edificios': {
    title: 'Edificios',
    subtitle: 'Explora comunidades en tarjetas con imagen · carrusel de 2 en pantalla',
  },
  '/app/platform/usuarios': {
    title: 'Usuarios',
    subtitle: 'Administradores de edificio y accesos a la plataforma',
  },
  '/app/platform/modulos': {
    title: 'Módulos',
    subtitle: 'Activación global y por edificio',
  },
  '/app/platform/configuracion': {
    title: 'Configuración',
    subtitle: 'Planes, límites y parámetros de la plataforma',
  },
}

export function PlatformLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const meta = routeMeta[pathname] ?? routeMeta['/app/platform']
  const mobileNav = user ? getNavForRole(user.role) : []

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const navLinkClass = (isActive: boolean) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-domo-cobalt text-white shadow-sm'
        : 'text-domo-deepblue/80 hover:text-domo-deepblue hover:bg-domo-cobalt/10 dark:text-domo-softwhite/75 dark:hover:text-domo-softwhite dark:hover:bg-white/8'
    }`

  return (
    <div className="min-h-screen flex bg-domo-softwhite dark:bg-domo-graphite">
      <aside className="hidden lg:flex flex-col w-64 shrink-0 glass-panel m-4 mr-0 p-4 border-domo-cobalt/10">
        <div className="mb-2">
          <Logo to="/app/platform" />
          <span className="inline-block mt-2 px-2 py-0.5 rounded-md bg-domo-cobalt/10 text-domo-cobalt text-[10px] font-bold uppercase tracking-wider">
            Plataforma
          </span>
        </div>
        <nav className="flex-1 space-y-1 mt-4">
          {mobileNav.map(({ to, icon: Icon, label, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => navLinkClass(isActive)}>
              {({ isActive }) => (
                <>
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'dark:text-domo-cobalt'}`} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto pt-4 border-t border-domo-black/8 dark:border-white/10">
          <div className="px-2 py-2">
            <p className="text-xs font-semibold text-domo-black dark:text-domo-softwhite/90">Admin plataforma</p>
            <p className="text-sm font-medium truncate text-domo-black dark:text-domo-softwhite">{user?.name}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-domo-deepblue/70 dark:text-domo-softwhite/70 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/5"
          >
            <LogOut className="w-4 h-4 dark:text-domo-cobalt" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 glass-panel m-2 p-4 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <span className="font-bold text-lg text-domo-black dark:text-domo-softwhite">URBANDESK</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Cerrar"
                className="text-domo-deepblue dark:text-domo-softwhite"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="space-y-1 flex-1">
              {mobileNav.map(({ to, icon: Icon, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) => navLinkClass(isActive)}
                >
                  {({ isActive }) => (
                    <>
                      <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'dark:text-domo-cobalt'}`} />
                      {label}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2.5 text-sm text-domo-deepblue/70 dark:text-domo-softwhite/70 hover:text-red-500"
            >
              <LogOut className="w-4 h-4 dark:text-domo-cobalt" />
              Cerrar sesión
            </button>
          </aside>
        </div>
      )}

      <main className="flex-1 flex flex-col min-w-0 p-4 lg:p-6 lg:pl-2">
        <Header title={meta.title} subtitle={meta.subtitle} onMenuClick={() => setMobileOpen(true)} />
        <div className="flex-1 animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
