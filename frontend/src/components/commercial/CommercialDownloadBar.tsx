import { Download, Loader2 } from 'lucide-react'
import { useState } from 'react'

export function CommercialDownloadBar() {
  const [busy, setBusy] = useState(false)

  const handleDownload = async () => {
    setBusy(true)
    try {
      const { downloadCommercialDossierPdf } = await import('../../lib/commercial/downloadCommercialDossierPdf')
      await downloadCommercialDossierPdf()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'No se pudo generar el PDF')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="commercial-print-bar">
      <div className="commercial-print-bar__inner">
        <p>
          <strong className="text-domo-deepblue">Dossier listo para entregar.</strong> Descargue el PDF profesional
          paginado para enviar a edificios y administradoras.
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={handleDownload}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-domo-cobalt text-white text-sm font-bold hover:brightness-110 shadow-lg shadow-domo-cobalt/25 transition-all disabled:opacity-60"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          {busy ? 'Generando PDF…' : 'Descargar PDF'}
        </button>
      </div>
    </div>
  )
}
