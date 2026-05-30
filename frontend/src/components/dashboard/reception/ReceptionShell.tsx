import {
  Bell,
  Building2,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  MessageSquarePlus,
  Package,
  Search,
  Settings,
  Shield,
  UserPlus,
  Users,
  Wifi,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Logo } from '../../Logo'
import { useAuth } from '../../../context/AuthContext'
import type { UserRole } from '../../../types/auth'

const navItems: {
  to: string
  label: string
  icon: typeof LayoutDashboard
  end?: boolean
  roles: UserRole[]
}[] = [
  { to: '/app', label: 'Vista general', icon: LayoutDashboard, end: true, roles: ['building', 'reception'] },
  { to: '/app/residentes', label: 'Residentes', icon: Users, roles: ['building'] },
  { to: '/app/seguridad', label: 'Acceso y seguridad', icon: Shield, roles: ['building', 'reception'] },
  { to: '/app/automatizacion', label: 'Dispositivos', icon: Wifi, roles: ['building'] },
  { to: '/app/administracion', label: 'Administración', icon: Building2, roles: ['building'] },
  { to: '/app/comunidad', label: 'Comunidad', icon: MessageSquarePlus, roles: ['building'] },
  { to: '/app/configuracion', label: 'Configuración', icon: Settings, roles: ['building', 'reception'] },
]

interface ReceptionShellProps {
  buildingName: string
  buildingAddress: string
  alertCount: number
  onNewVisit: () => void
  onNewParcel: () => void
  children: React.ReactNode
}

export function ReceptionShell({
  buildingName,
  buildingAddress,
  alertCount,
  onNewVisit,
  onNewParcel,
  children,
}: ReceptionShellProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const now = new Date()
  const visibleNav = navItems.filter((item) => user && item.roles.includes(user.role))

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="reception-desk min-h-screen flex bg-[#070b12] text-[#e8edf5]">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-[220px] shrink-0 flex-col border-r border-white/[0.06] bg-[#0a0f18]/90 backdrop-blur-xl">
        <div className="p-5 border-b border-white/[0.06]">
          <div className="scale-90 origin-left">
            <Logo variant="onDark" to="/app" />
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#4d8bff] mt-2">
            Smart Building
          </p>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-white/35">Menú</p>
          {visibleNav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to + label}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#1b4fff]/20 text-[#6ea8ff] shadow-[inset_0_0_20px_rgba(27,79,255,0.15)] border border-[#1b4fff]/30'
                    : 'text-white/55 hover:text-white/90 hover:bg-white/[0.04]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-white/[0.06]">
          <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-white/35">
            Acciones rápidas
          </p>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={onNewVisit}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-white/80 bg-white/[0.04] hover:bg-[#1b4fff]/15 hover:text-[#6ea8ff] border border-white/[0.06] transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Nueva visita
            </button>
            <button
              type="button"
              onClick={onNewParcel}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-white/80 bg-white/[0.04] hover:bg-[#1b4fff]/15 hover:text-[#6ea8ff] border border-white/[0.06] transition-colors"
            >
              <Package className="w-3.5 h-3.5" />
              Registrar encargo
            </button>
            <NavLink
              to="/app/seguridad"
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-white/80 bg-white/[0.04] hover:bg-[#1b4fff]/15 hover:text-[#6ea8ff] border border-white/[0.06] transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              Pase de acceso
            </NavLink>
          </div>
        </div>

        <div className="p-4 border-t border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1b4fff] to-[#0e7490] flex items-center justify-center text-xs font-bold">
              {(user?.name ?? 'R').slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate">{user?.name ?? 'Recepción'}</p>
              <p className="text-[10px] text-white/45">
                {user?.role === 'reception' ? 'Recepcionista' : 'Conserjería'}
              </p>
            </div>
            <ChevronDown className="w-4 h-4 text-white/30" />
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="shrink-0 flex flex-wrap items-center gap-3 px-4 lg:px-6 py-3 border-b border-white/[0.06] bg-[#0a0f18]/60 backdrop-blur-xl">
          <div className="lg:hidden">
            <div className="scale-90">
              <Logo variant="onDark" to="/app" />
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] min-w-[200px]">
            <Building2 className="w-4 h-4 text-[#4d8bff] shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{buildingName}</p>
              <p className="text-[10px] text-white/45 truncate">{buildingAddress}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-white/30 ml-auto shrink-0" />
          </div>

          <div className="hidden md:flex items-center gap-4 text-xs text-white/50 ml-auto">
            <span>28°C · Soleado</span>
            <span className="text-white/20">|</span>
            <span>
              {now.toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' })} ·{' '}
              {now.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold border border-emerald-500/25">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Sistemas operativos
            </span>
          </div>

          <div className="flex items-center gap-2 ml-auto md:ml-0">
            <button
              type="button"
              className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/[0.06]"
              aria-label="Buscar"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="relative p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/[0.06]"
              aria-label="Alertas"
            >
              <Bell className="w-4 h-4" />
              {alertCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                  {alertCount > 99 ? '99+' : alertCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-lg text-white/50 hover:text-red-400 hover:bg-red-500/10"
              aria-label="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-4 lg:p-5">{children}</div>
      </div>
    </div>
  )
}
