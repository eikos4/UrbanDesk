import { pdf } from '@react-pdf/renderer'
import { registerReportFonts } from '../buildingReport/fonts'
import { CommercialDossierPdfDocument } from './CommercialDossierPdf'

export async function downloadCommercialDossierPdf(): Promise<void> {
  registerReportFonts()
  const generatedAt = new Date().toLocaleString('es-CL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  const blob = await pdf(<CommercialDossierPdfDocument generatedAt={generatedAt} />).toBlob()
  const url = URL.createObjectURL(blob)
  const date = new Date().toISOString().slice(0, 10)
  const a = document.createElement('a')
  a.href = url
  a.download = `URBANDESK-dossier-comercial-${date}.pdf`
  a.click()
  URL.revokeObjectURL(url)
}
