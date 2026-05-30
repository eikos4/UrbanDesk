import { Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

export function PublicFooter() {
  return (
    <footer className="border-t border-domo-deepblue/10 dark:border-white/10 py-12 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row justify-between items-center gap-6 text-black">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-domo-cobalt" />
          <span className="font-bold text-black">URBANDESK</span>
        </div>
        <p className="text-sm text-black">© {new Date().getFullYear()} URBANDESK · By kodesk.cl developers</p>
        <div className="flex flex-wrap justify-center gap-6 sm:gap-8 text-sm font-medium text-black">
          <Link to="/login" className="text-black hover:text-domo-cobalt transition-colors">
            Ingresar
          </Link>
          <Link to="/comercial" className="text-black hover:text-domo-cobalt transition-colors">
            Comercial
          </Link>
          <a href="mailto:contacto@URBANDESK.cl" className="text-black hover:text-domo-cobalt transition-colors">
            Soporte
          </a>
        </div>
      </div>
    </footer>
  )
}
