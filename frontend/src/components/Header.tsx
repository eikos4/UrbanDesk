import { Bell, LogOut, Menu, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ThemeToggle } from './ThemeToggle'

interface HeaderProps {
  title: string
  subtitle?: string
  onMenuClick?: () => void
}

const iconBtnClass =
  'p-2.5 rounded-xl border border-domo-black/10 dark:border-white/15 text-domo-deepblue dark:text-domo-softwhite hover:bg-domo-cobalt/10 dark:hover:bg-white/8 transition-colors'

export function Header({ title, subtitle, onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const initials = (user?.name ?? 'DD')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
      <div className="flex items-center gap-3">
        {onMenuClick && (
          <button type="button" onClick={onMenuClick} className={iconBtnClass} aria-label="Menú">
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-domo-deepblue dark:text-domo-softwhite">{title}</h2>
          {subtitle && <p className="text-sm text-secondary mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-domo-deepblue/50 dark:text-domo-softwhite/50" />
          <input
            type="search"
            placeholder="Buscar..."
            className="pl-10 pr-4 py-2.5 rounded-xl glass-panel text-sm w-48 md:w-64 bg-transparent outline-none focus:ring-2 focus:ring-domo-cobalt/30 text-domo-deepblue dark:text-domo-softwhite placeholder:text-domo-deepblue/40 dark:placeholder:text-domo-softwhite/40"
          />
        </div>
        <button type="button" className={`relative ${iconBtnClass}`} aria-label="Notificaciones">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-domo-cobalt rounded-full" />
        </button>
        <ThemeToggle />
        <button
          type="button"
          onClick={handleLogout}
          className={`hidden sm:flex ${iconBtnClass} hover:bg-red-500/10 dark:hover:bg-red-500/15 hover:text-red-600 dark:hover:text-red-400`}
          aria-label="Salir"
        >
          <LogOut className="w-5 h-5" />
        </button>
        <div className="w-10 h-10 rounded-xl bg-domo-cobalt flex items-center justify-center text-white font-semibold text-sm glow-cobalt">
          {initials ?? 'DD'}
        </div>
      </div>
    </header>
  )
}
