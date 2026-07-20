import type { AdministrationStats, ExpenseCharge, ExpensePeriod } from '../../types/administration'
import type { ComplaintStats } from '../../types/complaints'
import type { MaintenanceStats } from '../../types/maintenance'
import type { SecurityStats } from '../../types/security'
import type { DashboardStats } from '../../types'
import type { UtilitiesDashboard } from '../../types/utilities'

export type CommitteeReportSnapshot = {
  generatedAt: string
  dashboardStats: DashboardStats | null
  administrationStats: AdministrationStats | null
  expensePeriods: ExpensePeriod[]
  periodCharges: Record<string, ExpenseCharge[]>
  securityStats: SecurityStats | null
  maintenanceStats: MaintenanceStats | null
  complaintStats: ComplaintStats | null
  utilities: UtilitiesDashboard | null
  financialRows: Array<{
    periodLabel: string
    paidPct: number
    paidAmount: number
    pendingAmount: number
    totalAmount: number
  }>
}

function escapeCsv(value: string | number): string {
  const s = String(value)
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

export function downloadCommitteeCsv(snapshot: CommitteeReportSnapshot): void {
  const lines: string[] = []
  lines.push('URBANDESK 360 — Informe comité')
  lines.push(`Generado,${escapeCsv(snapshot.generatedAt)}`)
  lines.push('')
  lines.push('Indicador,Valor')
  if (snapshot.dashboardStats) {
    lines.push(`Residentes,${snapshot.dashboardStats.residents}`)
    lines.push(`Unidades,${snapshot.dashboardStats.units}`)
    lines.push(`Tickets abiertos,${snapshot.dashboardStats.openTickets}`)
  }
  if (snapshot.administrationStats) {
    lines.push(`Cargos pendientes,${snapshot.administrationStats.pendingCharges}`)
    lines.push(`Cargos pagados,${snapshot.administrationStats.paidCharges}`)
    lines.push(`Monto total cargos,${snapshot.administrationStats.totalChargesAmount}`)
  }
  if (snapshot.securityStats) {
    lines.push(`Visitas hoy,${snapshot.securityStats.visitsToday}`)
    lines.push(`Visitas en edificio,${snapshot.securityStats.visitsCheckedIn}`)
  }
  if (snapshot.maintenanceStats) {
    lines.push(`Tickets mantenimiento abiertos,${snapshot.maintenanceStats.open}`)
    lines.push(`SLA en riesgo,${snapshot.maintenanceStats.slaWarning}`)
  }
  if (snapshot.complaintStats) {
    lines.push(`Reclamos abiertos,${snapshot.complaintStats.open}`)
  }
  lines.push('')
  lines.push('Periodo,% pagado,Monto pagado,Monto pendiente,Total')
  for (const row of snapshot.financialRows) {
    lines.push(
      [
        escapeCsv(row.periodLabel),
        row.paidPct.toFixed(1),
        row.paidAmount,
        row.pendingAmount,
        row.totalAmount,
      ].join(',')
    )
  }

  const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `urbandesk360-comite-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
