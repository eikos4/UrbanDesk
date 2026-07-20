import {
  ArrowLeft,
  Building2,
  ConciergeBell,
  Download,
  Eye,
  EyeOff,
  Globe2,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LoginVisual } from '../components/login/LoginVisual'
import '../components/login/Login.css'
import { Logo } from '../components/Logo'
import { PwaInstallModal } from '../components/PwaInstallModal'
import { demoAccounts, useAuth } from '../context/AuthContext'
import { detectPwaPlatform, isPwaStandalone } from '../hooks/usePwaInstall'
import { usePublicLightTheme } from '../hooks/usePublicLightTheme'
import { getHomeRouteForRole, type UserRole } from '../types/auth'

const roleConfig: Record<
  UserRole,
  { title: string; subtitle: string; emailPlaceholder: string; demoEmail: string; label: string }
> = {
  platform: {
    label: 'Plataforma',
    title: 'Panel global URBANDESK',
    subtitle: 'Vista de todos los edificios, planes, módulos y métricas de la plataforma.',
    emailPlaceholder: 'super@URBANDESK.cl',
    demoEmail: 'super@URBANDESK.cl',
  },
  building: {
    label: 'Edificio',
    title: 'Panel administrativo',
    subtitle: 'Gestiona residentes, gastos comunes y seguridad de tu comunidad.',
    emailPlaceholder: 'admin@edificio.cl',
    demoEmail: 'admin@edificio.cl',
  },
  reception: {
    label: 'Recepción',
    title: 'Centro de comando',
    subtitle: 'Visitas, encargos, accesos y alertas en tiempo real para conserjería.',
    emailPlaceholder: 'recepcion@edificio.cl',
    demoEmail: 'recepcion@edificio.cl',
  },
  resident: {
    label: 'Residente',
    title: 'Portal del vecino',
    subtitle: 'Pagos, reservas, encargos, visitas y avisos de tu edificio en un solo lugar.',
    emailPlaceholder: 'residente@domo.cl',
    demoEmail: 'residente@domo.cl',
  },
}

const LOGIN_PWA_DISMISS_KEY = 'urbandesk-pwa-login-dismiss'

export function Login() {
  usePublicLightTheme()

  const [role, setRole] = useState<UserRole>('building')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [pwaModalOpen, setPwaModalOpen] = useState(false)

  const { login, isAuthenticated, user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const fromState = (location.state as { from?: string })?.from
  const config = roleConfig[role]

  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      navigate(fromState ?? getHomeRouteForRole(user.role), { replace: true })
    }
  }, [authLoading, isAuthenticated, user, fromState, navigate])

  useEffect(() => {
    if (isPwaStandalone()) return
    if (sessionStorage.getItem(LOGIN_PWA_DISMISS_KEY)) return
    const platform = detectPwaPlatform()
    if (platform === 'android' || platform === 'ios' || platform === 'windows') {
      const timer = window.setTimeout(() => setPwaModalOpen(true), 900)
      return () => window.clearTimeout(timer)
    }
  }, [])

  const closePwaModal = () => {
    sessionStorage.setItem(LOGIN_PWA_DISMISS_KEY, '1')
    setPwaModalOpen(false)
  }

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole)
    setEmail(demoAccounts[newRole].email)
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password, role)
      navigate(fromState ?? getHomeRouteForRole(role), { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = () => {
    setEmail(config.demoEmail)
    setPassword('demo123')
    setError('')
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-domo-softwhite overflow-hidden">
      <PwaInstallModal open={pwaModalOpen} onClose={closePwaModal} />
      {/* Panel visual futurista */}
      <div className="relative hidden lg:block lg:w-[50%] xl:w-[52%] min-h-screen">
        <LoginVisual />
      </div>

      {/* Panel formulario */}
      <div className="flex-1 flex flex-col min-h-screen relative">
        <div
          className="absolute inset-0 pointer-events-none opacity-50"
          style={{
            backgroundImage: `
              radial-gradient(ellipse 80% 50% at 100% 0%, rgba(27,27,255,0.06), transparent),
              linear-gradient(rgba(30,58,95,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(30,58,95,0.03) 1px, transparent 1px)
            `,
            backgroundSize: 'auto, 40px 40px, 40px 40px',
          }}
        />

        <header className="relative z-10 flex items-center justify-between p-5 sm:p-6">
          <div className="lg:hidden">
            <Logo to="/" variant="light" size="sm" />
          </div>
          <Link
            to="/"
            className="ml-auto inline-flex items-center gap-1.5 text-sm font-semibold text-domo-deepblue hover:text-domo-cobalt transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al inicio
          </Link>
        </header>

        <div className="relative z-10 flex-1 flex items-center justify-center px-5 sm:px-10 pb-12">
          <div className="w-full max-w-[440px]">
            {/* Header móvil / intro */}
            <div className="lg:hidden mb-8 p-5 rounded-2xl bg-gradient-to-br from-domo-deepblue to-[#152a45] text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-domo-cobalt/30 rounded-full blur-2xl" />
              <p className="relative text-xs font-bold uppercase tracking-widest text-domo-cobalt">URBANDESK</p>
              <h1 className="relative text-2xl font-bold mt-2">
                Tu comunidad, <span className="text-domo-cobalt">conectada</span>
              </h1>
            </div>

            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-domo-cobalt/10 border border-domo-cobalt/20 text-domo-cobalt text-xs font-bold uppercase tracking-wider mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                Acceso seguro
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-black tracking-tight">Bienvenido</h2>
              <p className="text-domo-deepblue mt-2 text-sm">Ingresa a tu espacio URBANDESK</p>
            </div>

            {/* Selector de rol */}
            <div className="relative p-1 rounded-2xl bg-domo-cobalt/5 border border-domo-cobalt/15 mb-6">
              <div
                className="login-role-pill absolute top-1 bottom-1 w-[calc(25%-3px)] rounded-xl bg-domo-cobalt shadow-[0_4px_24px_rgba(27,27,255,0.35)]"
                style={{
                  left:
                    role === 'platform'
                      ? '4px'
                      : role === 'building'
                        ? 'calc(25% + 1px)'
                        : role === 'reception'
                          ? 'calc(50% + 0px)'
                          : 'calc(75% - 2px)',
                }}
              />
              <div className="relative grid grid-cols-4">
                <button
                  type="button"
                  onClick={() => handleRoleChange('platform')}
                  className={`relative z-10 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-colors duration-300 ${
                    role === 'platform' ? 'text-white' : 'text-domo-deepblue hover:text-domo-cobalt'
                  }`}
                >
                  <Globe2 className="w-4 h-4 shrink-0" />
                  Plataforma
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleChange('building')}
                  className={`relative z-10 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-colors duration-300 ${
                    role === 'building' ? 'text-white' : 'text-domo-deepblue hover:text-domo-cobalt'
                  }`}
                >
                  <Building2 className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">Edificio</span>
                  <span className="sm:hidden">Admin</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleChange('reception')}
                  className={`relative z-10 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-colors duration-300 ${
                    role === 'reception' ? 'text-white' : 'text-domo-deepblue hover:text-domo-cobalt'
                  }`}
                >
                  <ConciergeBell className="w-4 h-4 shrink-0" />
                  Recep.
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleChange('resident')}
                  className={`relative z-10 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-colors duration-300 ${
                    role === 'resident' ? 'text-white' : 'text-domo-deepblue hover:text-domo-cobalt'
                  }`}
                >
                  <User className="w-4 h-4 shrink-0" />
                  Residente
                </button>
              </div>
            </div>

            {/* Card formulario */}
            <div
              key={role}
              className="login-form-card relative rounded-2xl border border-domo-cobalt/15 bg-white shadow-[0_24px_64px_rgba(30,58,95,0.1)] overflow-hidden"
            >
              <div className="absolute inset-0 login-form-glow pointer-events-none" />
              <div className="relative p-6 sm:p-8">
                <div className="mb-6 pb-6 border-b border-domo-deepblue/[0.06]">
                  <h3 className="font-bold text-black text-lg">{config.title}</h3>
                  <p className="text-sm text-domo-deepblue mt-1 leading-relaxed">{config.subtitle}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-bold text-domo-deepblue uppercase tracking-wider mb-2"
                    >
                      Correo electrónico
                    </label>
                    <div className="login-input-ring relative rounded-xl border border-domo-deepblue/10 bg-domo-softwhite transition-all duration-300">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-domo-cobalt/50" />
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={config.emailPlaceholder}
                        required
                        autoComplete="email"
                        className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-transparent text-black outline-none placeholder:text-domo-deepblue/35"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="password"
                      className="block text-xs font-bold text-domo-deepblue uppercase tracking-wider mb-2"
                    >
                      Contraseña
                    </label>
                    <div className="login-input-ring relative rounded-xl border border-domo-deepblue/10 bg-domo-softwhite transition-all duration-300">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-domo-cobalt/50" />
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        autoComplete="current-password"
                        className="w-full pl-11 pr-12 py-3.5 rounded-xl bg-transparent text-black outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-domo-deepblue/40 hover:text-domo-cobalt transition-colors"
                        aria-label="Mostrar contraseña"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-3 rounded-xl">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="login-btn-shine w-full btn-primary py-4 text-base disabled:opacity-60 disabled:hover:translate-y-0 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Conectando...
                      </>
                    ) : (
                      <>
                        Ingresar a URBANDESK
                        <Sparkles className="w-4 h-4 opacity-90" />
                      </>
                    )}
                  </button>
                </form>

                <button
                  type="button"
                  onClick={fillDemo}
                  className="w-full mt-4 py-2.5 text-sm font-semibold text-domo-cobalt hover:text-domo-deepblue transition-colors"
                >
                  Usar cuenta demo →
                </button>

                {!isPwaStandalone() && (
                  <button
                    type="button"
                    onClick={() => setPwaModalOpen(true)}
                    className="w-full mt-3 py-3 rounded-xl border-2 border-domo-cobalt/25 bg-domo-cobalt/[0.04] text-sm font-semibold text-domo-cobalt hover:bg-domo-cobalt/10 transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Instalar app (Android / iPhone / Windows)
                  </button>
                )}
              </div>
            </div>

            
          </div>
        </div>
      </div>
    </div>
  )
}
