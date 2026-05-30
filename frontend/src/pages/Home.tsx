import {
  ArrowRight,
  Building2,
  Check,
  Shield,
  ShoppingBag,
  Sparkles,
  Users,
  Wifi,
  Zap,
  LayoutDashboard,
  Smartphone,
  Layers
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { DashboardPreview } from '../components/home/DashboardPreview'
import { HeroVisual } from '../components/home/HeroVisual'
import { PublicFooter } from '../components/PublicFooter'
import { PublicNavbar } from '../components/PublicNavbar'
import { usePublicLightTheme } from '../hooks/usePublicLightTheme'

const features = [
  { icon: Layers, title: 'Plataforma todo en uno', description: 'Centraliza administración, seguridad y comunicación en un solo lugar.' },
  { icon: ShoppingBag, title: 'Marketplace interno', description: 'Comercio seguro entre vecinos y emprendedores de la misma comunidad.' },
  { icon: Building2, title: 'Gestión inteligente', description: 'Optimiza gastos comunes, reservas y asambleas con herramientas de vanguardia.' },
  { icon: Shield, title: 'Seguridad avanzada', description: 'Control de acceso biométrico, alertas en tiempo real y registro de visitas.' },
  { icon: Wifi, title: 'Automatización residencial', description: 'Control de áreas comunes y domótica integrada para edificios del futuro.' },
  { icon: Users, title: 'Comunidad digital', description: 'Avisos oficiales, encuestas y comunicación directa entre residentes.' },
  { icon: Smartphone, title: 'Diseño moderno', description: 'Interfaces limpias y minimalistas, pensadas para la mejor experiencia de usuario.' },
  { icon: LayoutDashboard, title: 'Dashboard futurista', description: 'Métricas, gráficos y KPIs en tiempo real para administradores exigentes.' },
  { icon: Zap, title: 'Escalable', description: 'Arquitectura diseñada para gestionar múltiples condominios y comunidades sin esfuerzo.' },
]

const plans = [
  {
    name: 'Residente',
    price: 'Gratis',
    description: 'Acceso total a la comunidad digital',
    items: ['Marketplace vecinal', 'Reserva de áreas comunes', 'Avisos y encuestas', 'Comunicación con administración'],
  },
  {
    name: 'Edificio Smart',
    price: 'Desde 25 UF',
    period: '/anual',
    description: 'Para comunidades de hasta 100 unidades',
    items: ['Dashboard futurista', 'Gestión de gastos comunes', 'Módulo de seguridad avanzada', 'Automatización básica'],
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'A medida',
    description: 'Solución escalable para múltiples torres',
    items: ['Multicomunidad', 'API e integraciones IoT', 'Soporte prioritario 24/7', 'Onboarding dedicado'],
  },
]

export function Home() {
  usePublicLightTheme()

  return (
    <div className="home-page">
      <PublicNavbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-domo-deepblue/5 via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-domo-cobalt/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-24 md:pt-28 md:pb-32 relative">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            <div className="max-w-3xl animate-fade-in">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-domo-cobalt/10 text-domo-cobalt text-xs font-bold uppercase tracking-widest mb-6 border border-domo-cobalt/20">
                <Sparkles className="w-3.5 h-3.5" />
                Ecosistema digital
              </span>
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[3.25rem] xl:text-6xl font-bold tracking-tight text-black leading-[1.1]">
                Comunidades <span className="text-domo-cobalt">Inteligentes</span>. <br />
                <span className="text-domo-deepblue">Gestión del Futuro.</span>
              </h1>
              <p className="mt-6 text-lg md:text-xl text-domo-graphite max-w-2xl leading-relaxed">
                URBANDESK no es solo una plataforma de administración. Conecta residentes, seguridad y tecnología desde un panel minimalista y futurista. Todo desde un solo lugar.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row gap-4">
                <Link to="/login" className="btn-primary text-base px-8 py-3.5 gap-2">
                  Explorar plataforma <ArrowRight className="w-5 h-5" />
                </Link>
                <a href="#diferenciadores" className="btn-outline text-base px-8 py-3.5">
                  Ver diferenciadores
                </a>
              </div>
            </div>

            <div className="animate-fade-in order-first lg:order-last" style={{ animationDelay: '0.15s' }}>
              <HeroVisual />
            </div>
          </div>

          <div className="mt-20 md:mt-24 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <DashboardPreview />
          </div>
        </div>
      </section>

      {/* Diferenciadores */}
      <section id="diferenciadores" className="max-w-6xl mx-auto px-4 sm:px-6 py-24 md:py-32 relative">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-domo-cobalt tracking-tight">
            Diseñado para el futuro
          </h2>
          <p className="mt-4 text-domo-cobalt text-lg">
            Combinamos minimalismo y tecnología avanzada para ofrecerte un control absoluto.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, idx) => (
            <div key={f.title} className="home-card p-6 group animate-fade-in" style={{ animationDelay: `${idx * 0.1}s` }}>
              <div className="w-12 h-12 rounded-xl bg-domo-cobalt/10 flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110 group-hover:bg-domo-cobalt/20">
                <f.icon className="w-6 h-6 text-domo-cobalt" />
              </div>
              <h3 className="font-bold text-xl text-black mb-3">{f.title}</h3>
              <p className="text-black/80 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Arquitectura Modular */}
      <section id="modulos" className="bg-domo-graphite text-domo-softwhite py-24 md:py-32 relative overflow-hidden">
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[800px] h-[800px] bg-domo-deepblue/20 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-domo-cobalt text-sm font-bold uppercase tracking-widest mb-4">
                Arquitectura Escalable
              </p>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight">
                Módulos independientes. <br />
                <span className="text-domo-cobalt">Mantenimiento simple.</span>
              </h2>
              <p className="mt-6 text-domo-softwhite/70 text-lg leading-relaxed">
                URBANDESK se construirá bajo una arquitectura modular y escalable. Activa solo lo que tu comunidad necesita, permitiendo nuevas integraciones y personalización extrema.
              </p>
              <ul className="mt-8 space-y-4">
                {['Mantenimiento continuo sin caídas', 'Escalabilidad para múltiples comunidades', 'Nuevas integraciones IoT', 'Personalización por condominio'].map(
                  (m) => (
                    <li key={m} className="flex items-center gap-3 text-domo-softwhite/90">
                      <div className="w-6 h-6 rounded-full bg-domo-cobalt/20 flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5 text-domo-cobalt" />
                      </div>
                      {m}
                    </li>
                  )
                )}
              </ul>
            </div>
            <div className="glass-panel p-8 bg-white/5 border-white/10 relative">
              <div className="absolute -inset-0.5 bg-gradient-to-br from-domo-cobalt/30 to-transparent opacity-50 rounded-2xl blur pointer-events-none" />
              <div className="relative">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-xl bg-domo-deepblue flex items-center justify-center text-xl font-bold text-domo-cobalt border border-white/10">01</div>
                  <div>
                    <h3 className="text-xl font-bold">Panel de Administración</h3>
                    <p className="text-domo-softwhite/60 text-sm mt-1">Control centralizado y métricas</p>
                  </div>
                </div>
                <div className="h-px w-full bg-gradient-to-r from-white/10 to-transparent my-6" />
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-domo-deepblue flex items-center justify-center text-xl font-bold text-domo-cobalt border border-white/10">02</div>
                  <div>
                    <h3 className="text-xl font-bold">App para Residentes</h3>
                    <p className="text-domo-softwhite/60 text-sm mt-1">Pagos, marketplace y automatización</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Planes */}
      <section id="planes" className="max-w-6xl mx-auto px-4 sm:px-6 py-24 md:py-32">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-black tracking-tight">
            Planes a tu medida
          </h2>
          <p className="mt-4 text-black text-lg">
            Desde comunidades pequeñas hasta corporaciones inmobiliarias.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`home-card p-8 flex flex-col relative overflow-hidden ${
                plan.highlighted ? 'border-domo-cobalt/50 shadow-lg shadow-domo-cobalt/10 md:-translate-y-2' : ''
              }`}
            >
              {plan.highlighted && (
                <div className="absolute top-0 right-0">
                  <div className="bg-domo-cobalt text-white text-[10px] font-bold uppercase tracking-wider py-1 px-3 rounded-bl-lg">
                    Recomendado
                  </div>
                </div>
              )}
              <h3 className="text-2xl font-bold text-domo-deepblue dark:text-domo-softwhite">{plan.name}</h3>
              <p className="text-sm text-secondary mt-2 min-h-[40px]">{plan.description}</p>
              <div className="mt-6 mb-8">
                <span className="text-4xl font-bold text-domo-deepblue dark:text-domo-softwhite">{plan.price}</span>
                {plan.period && <span className="text-secondary ml-1">{plan.period}</span>}
              </div>
              <ul className="space-y-4 flex-1">
                {plan.items.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-secondary">
                    <Check className="w-5 h-5 text-domo-cobalt shrink-0" />
                    <span className="leading-tight">{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/login"
                className={`mt-10 w-full ${plan.highlighted ? 'btn-primary' : 'btn-outline'}`}
              >
                {plan.name === 'Enterprise' ? 'Contactar Ventas' : 'Comenzar Ahora'}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-24">
        <div className="relative rounded-[2rem] overflow-hidden">
          <div className="absolute inset-0 bg-domo-graphite" />
          <div className="absolute inset-0 bg-gradient-to-r from-domo-deepblue to-domo-graphite opacity-90" />
          <div className="absolute right-0 bottom-0 w-96 h-96 bg-domo-cobalt/20 rounded-full blur-[100px] pointer-events-none" />
          
          <div className="relative p-12 md:p-20 text-center text-domo-softwhite">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight">¿Listo para el futuro?</h2>
            <p className="mt-6 text-domo-softwhite/80 max-w-xl mx-auto text-lg">
              Únete a las comunidades inteligentes que ya confían en el ecosistema URBANDESK.
            </p>
            <Link
              to="/login"
              className="inline-flex mt-10 items-center gap-2 px-8 py-4 rounded-xl bg-domo-cobalt text-white font-bold hover:brightness-110 transition-all hover:-translate-y-1 shadow-lg shadow-domo-cobalt/30"
            >
              Crear cuenta gratis <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}
