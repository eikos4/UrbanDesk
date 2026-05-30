import { Link } from 'react-router-dom'
import { Logo } from './Logo'

export function PublicNavbar() {
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-xl border-b border-domo-cobalt/15 shadow-[0_1px_0_rgba(27,27,255,0.06)] transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        <Logo to="/" variant="light" />
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-domo-deepblue">
          <a href="/#diferenciadores" className="hover:text-domo-cobalt transition-colors">
            Diferenciadores
          </a>
          <a href="/#modulos" className="hover:text-domo-cobalt transition-colors">
            Módulos
          </a>
          <a href="/#planes" className="hover:text-domo-cobalt transition-colors">
            Planes
          </a>
          <Link to="/comercial" className="hover:text-domo-cobalt transition-colors">
            Comercial
          </Link>
        </nav>
        <div className="flex items-center gap-2 sm:gap-6">
          <Link
            to="/login"
            className="hidden sm:inline-flex text-sm font-semibold text-domo-deepblue hover:text-domo-cobalt transition-colors"
          >
            Iniciar sesión
          </Link>
          <Link to="/login" className="btn-primary text-sm px-5 py-2.5">
            Probar gratis
          </Link>
        </div>
      </div>
    </header>
  )
}
