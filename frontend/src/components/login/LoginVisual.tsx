import { Building2, Radio, Shield, ShoppingBag, Wifi } from 'lucide-react'
import { Link } from 'react-router-dom'

/**
 * Coloca tu imagen aquí (cualquiera de estos nombres/formatos):
 * frontend/public/images/login-bg.jpg
 * frontend/public/images/login-bg.webp
 * frontend/public/images/login-bg.png
 */
const LOGIN_BG_IMAGE = '/images/login-bg.jpg'

const chips = [
  { icon: Building2, label: 'Multi-edificio' },
  { icon: ShoppingBag, label: 'Marketplace' },
  { icon: Shield, label: 'Seguridad 24/7' },
  { icon: Wifi, label: 'IoT conectado' },
]

export function LoginVisual() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Imagen de fondo — archivo en frontend/public/images/login-bg.jpg */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${LOGIN_BG_IMAGE})` }}
        role="img"
        aria-label=""
      />
      <div className="absolute top-0 right-0 w-[520px] h-[520px] bg-domo-cobalt/20 rounded-full blur-[100px] login-visual-glow pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-domo-cobalt/10 rounded-full blur-[80px] pointer-events-none" />

      <div
        className="absolute inset-0 login-visual-grid opacity-25 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(27,27,255,0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(27,27,255,0.08) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
        }}
      />

      <div className="absolute inset-0 login-visual-scan pointer-events-none overflow-hidden">
        <div className="h-24 w-full bg-gradient-to-b from-domo-cobalt/15 to-transparent" />
      </div>

      {/* Contenido overlay */}
      <div className="relative z-10 flex flex-col h-full p-10 xl:p-14">
        <Link
          to="/"
          className="inline-flex items-center gap-3 text-white/90 hover:text-white transition-colors w-fit group"
        >
          <div className="w-10 h-10 rounded-xl bg-domo-cobalt/25 border border-domo-cobalt/40 flex items-center justify-center group-hover:bg-domo-cobalt/35 transition-colors shadow-lg shadow-domo-cobalt/20">
            <Radio className="w-5 h-5 text-domo-cobalt" />
          </div>
          <span className="font-bold text-xl tracking-tight">URBANDESK</span>
        </Link>

        <div className="flex-1 flex flex-col justify-center max-w-lg my-8">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-domo-cobalt/20 border border-domo-cobalt/35 text-domo-cobalt text-xs font-bold uppercase tracking-widest w-fit mb-6 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-domo-cobalt login-visual-orb" />
            Plataforma inteligente
          </span>
          <h1 className="text-4xl xl:text-5xl font-bold text-white leading-[1.08] tracking-tight">
            El futuro de tu
            <br />
            <span className="text-domo-cobalt">comunidad</span>
          </h1>
          <p className="mt-5 text-white/65 text-lg leading-relaxed">
            Marketplace, administración, seguridad e IoT en un ecosistema diseñado para edificios conectados.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-3">
            {chips.map((chip, i) => (
              <div
                key={chip.label}
                className="login-visual-chip flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md"
                style={{ animationDelay: `${i * 0.4}s` }}
              >
                <chip.icon className="w-4 h-4 text-domo-cobalt shrink-0" />
                <span className="text-sm font-semibold text-white/85">{chip.label}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-white/35 text-sm">© {new Date().getFullYear()} URBANDESK · kodesk.cl</p>
      </div>
    </div>
  )
}
