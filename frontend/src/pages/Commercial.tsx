import { FileText } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CommercialDossierReport } from '../components/commercial/CommercialDossierReport'
import { CommercialDownloadBar } from '../components/commercial/CommercialDownloadBar'
import { PublicFooter } from '../components/PublicFooter'
import { PublicNavbar } from '../components/PublicNavbar'
import { usePublicLightTheme } from '../hooks/usePublicLightTheme'
import '../styles/commercial-report.css'

export function Commercial() {
  usePublicLightTheme()

  return (
    <div className="home-page min-h-screen flex flex-col bg-domo-softwhite">
      <PublicNavbar />

      <main className="flex-1 w-full">
        <div className="commercial-page-header max-w-5xl mx-auto px-4 sm:px-6 pt-10 pb-6 no-print">
          <Link to="/" className="text-sm font-semibold text-domo-cobalt hover:underline">
            ← Volver al inicio
          </Link>
          <div className="mt-6 flex items-start gap-4">
            <div className="p-3 rounded-xl bg-domo-cobalt/10 shrink-0">
              <FileText className="w-8 h-8 text-domo-cobalt" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-domo-deepblue tracking-tight">Comercial</h1>
              <p className="mt-2 text-domo-graphite text-lg max-w-2xl">
                Dossier comercial URBANDESK para presentar a edificios y administradoras. Vista previa en pantalla; use el
                botón inferior para descargar el PDF.
              </p>
            </div>
          </div>
        </div>

        <div className="commercial-report-wrap max-w-5xl mx-auto px-4 sm:px-6 pb-8">
          <CommercialDossierReport />
        </div>

        <CommercialDownloadBar />
      </main>

      <div className="no-print">
        <PublicFooter />
      </div>
    </div>
  )
}
