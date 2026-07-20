import {
  AlertTriangle,
  Building2,
  CalendarDays,
  Droplets,
  FileDown,
  FileSpreadsheet,
  Gauge,
  Hammer,
  MessageSquareWarning,
  ShieldAlert,
  Shield,
  Ticket,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
  Wifi,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { StatCard } from '../components/StatCard'
import { AuditTrailPanel } from '../components/audit/AuditTrailPanel'
import { api } from '../lib/api'
import { downloadBuildingReportPdf } from '../lib/buildingReport/downloadBuildingReport'
import { downloadCommitteeCsv } from '../lib/urbandesk360/exportCommitteeReport'
import type { DashboardStats } from '../types'
import type { AdministrationStats, ExpenseCharge, ExpensePeriod } from '../types/administration'
import type { ComplaintStats } from '../types/complaints'
import type { MaintenanceStats } from '../types/maintenance'
import type { SecurityStats } from '../types/security'
import type { UtilitiesDashboard } from '../types/utilities'

function formatCLP(value: number): string {
  return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(value)
}

function compactMoney(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${Math.round(value / 1_000)}K`
  return String(Math.round(value))
}

function monthLabel(dateInput: string): string {
  const d = new Date(dateInput)
  return Number.isNaN(d.getTime())
    ? dateInput
    : d.toLocaleDateString('es-CL', { month: 'short', year: '2-digit' }).replace('.', '')
}

function TrendChip({ delta }: { delta: number }) {
  const up = delta > 0
  const Icon = up ? TrendingUp : TrendingDown
  const cls = up ? 'text-emerald-600 bg-emerald-500/10' : 'text-red-600 bg-red-500/10'
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold ${cls}`}>
      <Icon className="w-3.5 h-3.5" />
      {delta > 0 ? '+' : ''}
      {delta.toFixed(1)}%
    </span>
  )
}

function PaymentBars({
  data,
}: {
  data: Array<{ periodLabel: string; paidPct: number; paidAmount: number; pendingAmount: number }>
}) {
  return (
    <div className="space-y-2">
      {data.map((row) => (
        <div key={row.periodLabel}>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-domo-deepblue/80 dark:text-domo-softwhite/80">
              {row.periodLabel}
            </span>
            <span className="text-secondary">
              {row.paidPct.toFixed(0)}% pagado · {compactMoney(row.paidAmount)} /{' '}
              {compactMoney(row.paidAmount + row.pendingAmount)}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-domo-deepblue/10 overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: `${row.paidPct}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

function DistributionBars({
  rows,
}: {
  rows: Array<{ label: string; value: number }>
}) {
  const max = Math.max(...rows.map((r) => r.value), 1)
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-domo-deepblue/70 dark:text-domo-softwhite/70">{r.label}</span>
            <span className="font-semibold text-domo-deepblue dark:text-domo-softwhite">{r.value}</span>
          </div>
          <div className="h-2 rounded-full bg-domo-deepblue/10 overflow-hidden">
            <div className="h-full bg-domo-cobalt" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export function UrbanDesk360() {
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null)
  const [administrationStats, setAdministrationStats] = useState<AdministrationStats | null>(null)
  const [expensePeriods, setExpensePeriods] = useState<ExpensePeriod[]>([])
  const [periodCharges, setPeriodCharges] = useState<Record<string, ExpenseCharge[]>>({})
  const [securityStats, setSecurityStats] = useState<SecurityStats | null>(null)
  const [maintenanceStats, setMaintenanceStats] = useState<MaintenanceStats | null>(null)
  const [complaintStats, setComplaintStats] = useState<ComplaintStats | null>(null)
  const [utilities, setUtilities] = useState<UtilitiesDashboard | null>(null)
  const [exportBusy, setExportBusy] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    Promise.all([
      api.dashboard.stats(),
      api.administration.stats(),
      api.administration.expenses.list(),
      api.security.stats(),
      api.maintenance.stats(),
      api.complaints.stats(),
      api.utilities.dashboard(30),
    ])
      .then(async ([dashboard, admin, periods, security, maintenance, complaints, utilitiesData]) => {
        const selected = periods.slice(0, 6)
        const chargesEntries = await Promise.all(
          selected.map(async (p) => [p.id, await api.administration.expenses.charges(p.id)] as const)
        )

        setDashboardStats(dashboard)
        setAdministrationStats(admin)
        setExpensePeriods(selected)
        setPeriodCharges(Object.fromEntries(chargesEntries))
        setSecurityStats(security)
        setMaintenanceStats(maintenance)
        setComplaintStats(complaints)
        setUtilities(utilitiesData)
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    load()
    const interval = setInterval(load, 60_000)
    return () => clearInterval(interval)
  }, [load])

  const occupancyPct = useMemo(() => {
    if (!dashboardStats || dashboardStats.units === 0) return 0
    return Math.round((dashboardStats.residents / dashboardStats.units) * 100)
  }, [dashboardStats])

  const iotCoveragePct = useMemo(() => {
    if (!utilities || utilities.summary.activeMeters === 0) return 0
    return Math.round((utilities.summary.iotLinkedMeters / utilities.summary.activeMeters) * 100)
  }, [utilities])

  const financialKpis = useMemo(() => {
    const monthRows = expensePeriods
      .map((p) => {
        const charges = periodCharges[p.id] ?? []
        const total = charges.reduce((acc, c) => acc + c.amount, 0)
        const paid = charges
          .filter((c) => c.status === 'paid')
          .reduce((acc, c) => acc + c.amount, 0)
        const pending = Math.max(total - paid, 0)
        const paidPct = total > 0 ? (paid / total) * 100 : 0
        return {
          periodLabel: monthLabel(p.periodMonth),
          paidPct,
          paidAmount: paid,
          pendingAmount: pending,
          totalAmount: total,
        }
      })
      .reverse()

    const current = monthRows[monthRows.length - 1]
    const previous = monthRows[monthRows.length - 2]
    const collectedDeltaPct =
      current && previous && previous.paidAmount > 0
        ? ((current.paidAmount - previous.paidAmount) / previous.paidAmount) * 100
        : 0

    const currentMorosityPct =
      current && current.totalAmount > 0
        ? (current.pendingAmount / current.totalAmount) * 100
        : 0

    return {
      monthRows,
      collectedDeltaPct,
      currentMorosityPct,
      currentCollected: current?.paidAmount ?? 0,
      currentPending: current?.pendingAmount ?? 0,
    }
  }, [expensePeriods, periodCharges])

  const maintenanceCostModel = useMemo(() => {
    const open = maintenanceStats?.open ?? 0
    const inProgress = maintenanceStats?.inProgress ?? 0
    const waitingVendor = maintenanceStats?.waitingVendor ?? 0
    const urgent = maintenanceStats?.urgentOpen ?? 0
    const overdue = maintenanceStats?.slaOverdue ?? 0

    // Estimación operacional para demo ejecutiva (no reemplaza ERP contable).
    const estimatedOpenCost =
      open * 95000 + inProgress * 140000 + waitingVendor * 180000 + urgent * 260000
    const slaRiskCost = overdue * 70000

    return { estimatedOpenCost, slaRiskCost }
  }, [maintenanceStats])

  const exportPdf = async () => {
    setExportBusy(true)
    try {
      await downloadBuildingReportPdf()
    } catch {
      alert('No se pudo generar el PDF')
    } finally {
      setExportBusy(false)
    }
  }

  const exportCsv = () => {
    downloadCommitteeCsv({
      generatedAt: new Date().toISOString(),
      dashboardStats,
      administrationStats,
      expensePeriods,
      periodCharges,
      securityStats,
      maintenanceStats,
      complaintStats,
      utilities,
      financialRows: financialKpis.monthRows,
    })
  }

  if (loading && !dashboardStats) {
    return (
      <div className="glass-panel p-12 text-center text-secondary animate-pulse">
        Cargando UrbanDesk 360...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="glass-panel p-5 border-domo-cobalt/25">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-domo-cobalt">UrbanDesk 360</p>
            <h2 className="mt-2 text-2xl font-bold text-domo-deepblue dark:text-domo-softwhite">
              Vista ejecutiva de KPIs
            </h2>
            <p className="mt-1 text-sm text-secondary">
              Estado consolidado del edificio y su operación, actualizado cada 60 segundos.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportPdf}
              disabled={exportBusy}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-domo-cobalt text-white text-sm font-semibold hover:opacity-95 disabled:opacity-60"
            >
              <FileDown className="w-4 h-4" />
              PDF comité
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-domo-cobalt/30 text-domo-cobalt text-sm font-semibold hover:bg-domo-cobalt/10"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Excel (CSV)
            </button>
            <button
              type="button"
              onClick={load}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-domo-cobalt/30 text-domo-cobalt text-sm font-semibold hover:bg-domo-cobalt/10"
            >
              <Gauge className="w-4 h-4" />
              Actualizar KPIs
            </button>
          </div>
        </div>
      </section>

      <section>
        <h3 className="text-sm font-medium text-domo-deepblue/60 dark:text-domo-softwhite/50 uppercase tracking-wider mb-3">
          KPIs estratégicos
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <StatCard label="Residentes" value={dashboardStats?.residents ?? 0} icon={Users} />
          <StatCard label="Unidades" value={dashboardStats?.units ?? 0} icon={Building2} />
          <StatCard label="Ocupación estimada" value={`${occupancyPct}%`} icon={Wallet} />
          <StatCard
            label="Recaudación mes actual"
            value={formatCLP(financialKpis.currentCollected)}
            icon={CalendarDays}
          />
          <StatCard label="Dispositivos IoT" value={dashboardStats?.automationDevices ?? 0} icon={Wifi} />
        </div>
      </section>

      <section className="grid xl:grid-cols-5 gap-4">
        <div className="xl:col-span-3 glass-panel p-5">
          <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
            <div>
              <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite">
                Comparativa mensual de pagos
              </h3>
              <p className="text-xs text-secondary mt-1">Últimos períodos de gastos comunes</p>
            </div>
            <TrendChip delta={financialKpis.collectedDeltaPct} />
          </div>
          <PaymentBars data={financialKpis.monthRows} />
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <p className="text-xs text-emerald-700">Recaudado mes actual</p>
              <p className="text-lg font-bold text-emerald-800">{formatCLP(financialKpis.currentCollected)}</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <p className="text-xs text-amber-700">Pendiente mes actual</p>
              <p className="text-lg font-bold text-amber-800">{formatCLP(financialKpis.currentPending)}</p>
            </div>
          </div>
        </div>
        <div className="xl:col-span-2 glass-panel p-5">
          <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite mb-4">Riesgo financiero</h3>
          <div className="space-y-3">
            <StatCard
              label="Morosidad estimada"
              value={`${financialKpis.currentMorosityPct.toFixed(1)}%`}
              icon={Wallet}
              accent={financialKpis.currentMorosityPct > 25}
            />
            <StatCard
              label="Cargos pendientes"
              value={administrationStats?.pendingCharges ?? 0}
              icon={CalendarDays}
            />
            <StatCard
              label="Monto por cobrar"
              value={formatCLP(administrationStats?.totalChargesAmount ?? 0)}
              icon={Gauge}
            />
          </div>
        </div>
      </section>

      <section className="grid xl:grid-cols-5 gap-4">
        <div className="xl:col-span-3 glass-panel p-5">
          <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
            <div>
              <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite">
                Mantenciones: estado y costos operativos
              </h3>
              <p className="text-xs text-secondary mt-1">
                Distribución de tickets y exposición de costo por backlog
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold bg-domo-cobalt/10 text-domo-cobalt">
              <Hammer className="w-3.5 h-3.5" />
              Vista Pro
            </span>
          </div>
          <DistributionBars
            rows={[
              { label: 'Abiertos', value: maintenanceStats?.open ?? 0 },
              { label: 'En curso', value: maintenanceStats?.inProgress ?? 0 },
              { label: 'Espera proveedor', value: maintenanceStats?.waitingVendor ?? 0 },
              { label: 'SLA warning', value: maintenanceStats?.slaWarning ?? 0 },
              { label: 'SLA vencidos', value: maintenanceStats?.slaOverdue ?? 0 },
            ]}
          />
          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            <div className="p-3 rounded-xl bg-domo-cobalt/10 border border-domo-cobalt/20">
              <p className="text-xs text-domo-deepblue/70">Costo operativo estimado backlog</p>
              <p className="text-lg font-bold text-domo-deepblue dark:text-domo-softwhite">
                {formatCLP(maintenanceCostModel.estimatedOpenCost)}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">
              <p className="text-xs text-red-700">Riesgo por incumplimiento SLA</p>
              <p className="text-lg font-bold text-red-700">
                {formatCLP(maintenanceCostModel.slaRiskCost)}
              </p>
            </div>
          </div>
        </div>
        <div className="xl:col-span-2 grid gap-3">
          <StatCard label="Visitas hoy" value={securityStats?.visitsToday ?? 0} icon={Shield} />
          <StatCard label="Visitas en edificio" value={securityStats?.visitsCheckedIn ?? 0} icon={ShieldAlert} />
          <StatCard label="Tickets abiertos" value={maintenanceStats?.open ?? 0} icon={Ticket} />
          <StatCard
            label="SLA vencidos"
            value={maintenanceStats?.slaOverdue ?? 0}
            icon={AlertTriangle}
            accent={(maintenanceStats?.slaOverdue ?? 0) > 0}
          />
        </div>
      </section>

      <section>
        <h3 className="text-sm font-medium text-domo-deepblue/60 dark:text-domo-softwhite/50 uppercase tracking-wider mb-3">
          Comunidad y servicios
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard label="Reclamos abiertos" value={complaintStats?.open ?? 0} icon={MessageSquareWarning} />
          <StatCard label="Sugerencias" value={complaintStats?.suggestions ?? 0} icon={MessageSquareWarning} />
          <StatCard label="Alertas de consumo" value={utilities?.summary.openAlerts ?? 0} icon={Droplets} />
          <StatCard label="Cobertura IoT medidores" value={`${iotCoveragePct}%`} icon={Gauge} />
        </div>
      </section>

      <AuditTrailPanel title="Auditoría para comité" limit={50} />
    </div>
  )
}
