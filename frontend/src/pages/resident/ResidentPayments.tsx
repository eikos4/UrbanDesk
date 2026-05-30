import { CheckCircle2, Droplets, Lightbulb, Wallet } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../lib/api'
import { formatCLP } from '../../types/administration'
import type { ResidentExpenseCharge } from '../../types/residentHome'

type PaymentKind = 'common' | 'water' | 'electricity'
type SimMethod = 'transfer' | 'debit' | 'credit' | 'wallet'

function kindFromLabel(label: string): PaymentKind {
  const normalized = label.toLowerCase()
  if (normalized.includes('agua')) return 'water'
  if (normalized.includes('luz')) return 'electricity'
  return 'common'
}

function kindMeta(kind: PaymentKind) {
  switch (kind) {
    case 'water':
      return { label: 'Agua', icon: Droplets, className: 'text-sky-600' }
    case 'electricity':
      return { label: 'Luz', icon: Lightbulb, className: 'text-amber-600' }
    default:
      return { label: 'Gastos comunes', icon: Wallet, className: 'text-domo-cobalt' }
  }
}

function monthLabel(periodMonth: string): string {
  const d = new Date(periodMonth)
  if (Number.isNaN(d.getTime())) return periodMonth
  return d.toLocaleDateString('es-CL', { month: 'short', year: '2-digit' }).replace('.', '')
}

function SimulatePaymentModal({
  charge,
  busy,
  onClose,
  onConfirm,
}: {
  charge: ResidentExpenseCharge | null
  busy: boolean
  onClose: () => void
  onConfirm: (method: SimMethod) => void
}) {
  const [method, setMethod] = useState<SimMethod>('transfer')

  if (!charge) return null
  const kind = kindFromLabel(charge.periodLabel)
  const meta = kindMeta(kind)
  const Icon = meta.icon

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/45" onClick={onClose} />
      <div className="relative w-full max-w-md glass-panel p-5">
        <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite">Simular pago (demo)</h3>
        <p className="text-sm text-secondary mt-1">
          Flujo temporal hasta integrar Mercado Pago.
        </p>
        <div className="mt-4 p-3 rounded-xl border border-domo-deepblue/10">
          <p className="font-semibold text-domo-deepblue dark:text-domo-softwhite">{charge.periodLabel}</p>
          <p className="text-xs text-secondary mt-1">Vence {new Date(charge.dueDate).toLocaleDateString('es-CL')}</p>
          <p className={`text-xs mt-1 inline-flex items-center gap-1 ${meta.className}`}>
            <Icon className="w-3.5 h-3.5" />
            {meta.label}
          </p>
          <p className="text-xl font-bold text-domo-cobalt mt-2">{formatCLP(charge.amount)}</p>
        </div>
        <div className="mt-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wide text-domo-cobalt">Método simulado</p>
          {[
            { id: 'transfer', label: 'Transferencia' },
            { id: 'debit', label: 'Tarjeta débito' },
            { id: 'credit', label: 'Tarjeta crédito' },
            { id: 'wallet', label: 'Billetera digital' },
          ].map((m) => (
            <label key={m.id} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                checked={method === m.id}
                onChange={() => setMethod(m.id as SimMethod)}
              />
              {m.label}
            </label>
          ))}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-domo-deepblue/20 text-sm font-semibold"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onConfirm(method)}
            className="px-4 py-2 rounded-xl bg-domo-cobalt text-white text-sm font-bold disabled:opacity-60"
          >
            Confirmar simulación
          </button>
        </div>
      </div>
    </div>
  )
}

export function ResidentPayments() {
  const [charges, setCharges] = useState<ResidentExpenseCharge[]>([])
  const [busy, setBusy] = useState(false)
  const [kindFilter, setKindFilter] = useState<PaymentKind | 'all'>('all')
  const [selectedCharge, setSelectedCharge] = useState<ResidentExpenseCharge | null>(null)

  const load = useCallback(() => {
    api.resident.charges.list().then(setCharges).catch(() => setCharges([]))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handlePay = async (charge: ResidentExpenseCharge, method: SimMethod) => {
    setBusy(true)
    try {
      await api.resident.charges.pay(charge.id)
      alert(
        `Pago simulado correctamente (${method.toUpperCase()}).\n\nPróximo paso: conectar este flujo con Mercado Pago Checkout Pro.`
      )
      setSelectedCharge(null)
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const pending = charges.filter((c) => c.status === 'pending' || c.status === 'overdue')
  const paid = charges.filter((c) => c.status === 'paid')
  const filteredPending =
    kindFilter === 'all' ? pending : pending.filter((c) => kindFromLabel(c.periodLabel) === kindFilter)

  const summary = useMemo(() => {
    const pendingAmount = pending.reduce((sum, c) => sum + c.amount, 0)
    const paidAmount = paid.reduce((sum, c) => sum + c.amount, 0)
    const byMonth = charges.reduce<Record<string, { paid: number; pending: number }>>((acc, c) => {
      const key = monthLabel(c.periodMonth)
      if (!acc[key]) acc[key] = { paid: 0, pending: 0 }
      if (c.status === 'paid') acc[key].paid += c.amount
      else acc[key].pending += c.amount
      return acc
    }, {})
    return { pendingAmount, paidAmount, byMonth: Object.entries(byMonth).slice(0, 4) }
  }, [charges, pending, paid])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">Mi edificio</p>
          <h2 className="text-xl font-bold text-domo-deepblue dark:text-domo-softwhite flex items-center gap-2">
            <Wallet className="w-6 h-6 text-domo-cobalt" />
            Mis pagos
          </h2>
          <p className="text-sm text-secondary mt-1">
            Agua, luz y gastos comunes de tu unidad (histórico demo de 3 meses)
          </p>
        </div>
        <Link to="/app" className="text-sm font-semibold text-domo-cobalt hover:underline">
          ← Volver a Mi hogar
        </Link>
      </div>

      <section className="grid md:grid-cols-3 gap-3">
        <div className="glass-panel p-4">
          <p className="text-xs text-secondary">Pendiente total</p>
          <p className="text-xl font-bold text-amber-600 mt-1">{formatCLP(summary.pendingAmount)}</p>
        </div>
        <div className="glass-panel p-4">
          <p className="text-xs text-secondary">Pagado acumulado</p>
          <p className="text-xl font-bold text-emerald-600 mt-1">{formatCLP(summary.paidAmount)}</p>
        </div>
        <div className="glass-panel p-4">
          <p className="text-xs text-secondary">Documentos asociados</p>
          <p className="text-xl font-bold text-domo-cobalt mt-1">{charges.length} cargos</p>
        </div>
      </section>

      <section className="glass-panel p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-domo-cobalt mb-3">Comparativa mensual</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {summary.byMonth.map(([month, v]) => (
            <div key={month} className="p-3 rounded-xl border border-domo-deepblue/10">
              <p className="text-sm font-semibold text-domo-deepblue dark:text-domo-softwhite">{month}</p>
              <p className="text-xs text-emerald-600 mt-1">Pagado: {formatCLP(v.paid)}</p>
              <p className="text-xs text-amber-600">Pendiente: {formatCLP(v.pending)}</p>
            </div>
          ))}
        </div>
      </section>

      {pending.length > 0 && (
        <section className="glass-panel p-5 border-amber-500/30">
          <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
            <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite">
              Pendientes ({pending.length})
            </h3>
            <div className="flex gap-1">
              {[
                { id: 'all', label: 'Todos' },
                { id: 'common', label: 'Gastos comunes' },
                { id: 'water', label: 'Agua' },
                { id: 'electricity', label: 'Luz' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setKindFilter(f.id as PaymentKind | 'all')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                    kindFilter === f.id
                      ? 'bg-domo-cobalt text-white'
                      : 'bg-domo-cobalt/10 text-domo-cobalt'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            {filteredPending.map((c) => {
              const kind = kindFromLabel(c.periodLabel)
              const meta = kindMeta(kind)
              const Icon = meta.icon
              return (
                <div
                  key={c.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-domo-deepblue/10 dark:border-white/10"
                >
                  <div>
                    <p className="font-semibold text-domo-deepblue dark:text-domo-softwhite">{c.periodLabel}</p>
                    <p className="text-sm text-secondary mt-0.5">
                      Vence {new Date(c.dueDate).toLocaleDateString('es-CL')} · Depto {c.unitNumber}
                    </p>
                    <p className={`text-xs mt-1 inline-flex items-center gap-1 ${meta.className}`}>
                      <Icon className="w-3.5 h-3.5" />
                      {meta.label}
                    </p>
                    <p className="text-xl font-bold text-domo-cobalt mt-2">{formatCLP(c.amount)}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setSelectedCharge(c)}
                    className="px-5 py-2.5 rounded-xl bg-domo-cobalt text-white text-sm font-bold hover:opacity-90 shrink-0"
                  >
                    Pagar (simular)
                  </button>
                </div>
              )
            })}
            {filteredPending.length === 0 && (
              <p className="text-sm text-secondary text-center py-6">No hay cargos para ese filtro.</p>
            )}
          </div>
        </section>
      )}

      <section className="glass-panel p-5">
        <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite mb-4 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          Historial pagado
        </h3>
        {paid.length === 0 ? (
          <p className="text-sm text-secondary text-center py-6">Aún no hay pagos registrados.</p>
        ) : (
          <div className="space-y-2">
            {paid.map((c) => (
              <div
                key={c.id}
                className="flex justify-between items-center p-3 rounded-xl border border-domo-deepblue/8 dark:border-white/8"
              >
                <div>
                  <p className="font-medium text-domo-deepblue dark:text-domo-softwhite">{c.periodLabel}</p>
                  <p className="text-xs text-secondary">
                    Pagado {c.paidAt ? new Date(c.paidAt).toLocaleDateString('es-CL') : '—'}
                  </p>
                </div>
                <p className="font-bold text-emerald-600 dark:text-emerald-400">{formatCLP(c.amount)}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <SimulatePaymentModal
        charge={selectedCharge}
        busy={busy}
        onClose={() => setSelectedCharge(null)}
        onConfirm={(method) => selectedCharge && handlePay(selectedCharge, method)}
      />
    </div>
  )
}
