import { pdf } from '@react-pdf/renderer'
import { api } from '../api'
import { BuildingReportDocument } from './BuildingReportDocument'
import { registerReportFonts } from './fonts'

export async function downloadBuildingReportPdf(): Promise<void> {
  registerReportFonts()
  const data = await api.reports.buildingSummary()
  const blob = await pdf(<BuildingReportDocument data={data} />).toBlob()
  const url = URL.createObjectURL(blob)
  const slug = data.building.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
  const date = new Date(data.generatedAt).toISOString().slice(0, 10)
  const a = document.createElement('a')
  a.href = url
  a.download = `URBANDESK-informe-${slug || 'edificio'}-${date}.pdf`
  a.click()
  URL.revokeObjectURL(url)
}
