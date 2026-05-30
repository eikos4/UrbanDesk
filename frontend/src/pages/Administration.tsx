import {
  Building2,
  Calendar,
  Check,
  FileText,
  PenLine,
  Plus,
  Receipt,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { ExpensePeriodModal } from '../components/administration/ExpensePeriodModal'
import { ReservationFormModal } from '../components/administration/ReservationFormModal'
import { DocumentSignaturesPanel } from '../components/documents/DocumentSignaturesPanel'
import { StatCard } from '../components/StatCard'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import type {
  AdministrationStats,
  Amenity,
  DocumentFormData,
  ExpenseCharge,
  ExpensePeriod,
  Reservation,
} from '../types/administration'
import type { AdminBuildingDocument, DocumentSignature } from '../types/documentSignatures'
import { signatureKindLabel } from '../types/documentSignatures'
import { formatCLP as formatMoney } from '../types/administration'
import type { Resident } from '../types/residents'

type Tab = 'expenses' | 'reservations' | 'documents'

const statusLabel: Record<string, string> = {
  pending: 'Pendiente',
  paid: 'Pagado',
  overdue: 'Vencido',
  confirmed: 'Confirmada',
  cancelled: 'Cancelada',
}

export function Administration() {
  const { user } = useAuth()
  const [tab, setTab] = useState<Tab>('expenses')
  const [stats, setStats] = useState<AdministrationStats | null>(null)
  const [periods, setPeriods] = useState<ExpensePeriod[]>([])
  const [selectedPeriodId, setSelectedPeriodId] = useState<string | null>(null)
  const [charges, setCharges] = useState<ExpenseCharge[]>([])
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [documents, setDocuments] = useState<AdminBuildingDocument[]>([])
  const [signaturesDoc, setSignaturesDoc] = useState<AdminBuildingDocument | null>(null)
  const [verifyToken, setVerifyToken] = useState('')
  const [verifiedSig, setVerifiedSig] = useState<DocumentSignature | null>(null)
  const [verifyError, setVerifyError] = useState('')
  const [amenities, setAmenities] = useState<Amenity[]>([])
  const [residents, setResidents] = useState<Resident[]>([])
  const [expenseModalOpen, setExpenseModalOpen] = useState(false)
  const [reservationModalOpen, setReservationModalOpen] = useState(false)
  const [docForm, setDocForm] = useState<DocumentFormData>({
    title: '',
    category: 'acta',
    url: '',
    description: '',
    bodyText: '',
    requiresSignature: false,
    signatureKind: null,
  })
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    api.administration.stats().then(setStats).catch(() => {})
    api.administration.expenses.list().then((list) => {
      setPeriods(list)
      setSelectedPeriodId((prev) => prev ?? list[0]?.id ?? null)
    }).catch(() => {})
    api.administration.reservations.list().then(setReservations).catch(() => {})
    api.administration.documents.list().then(setDocuments).catch(() => {})
    api.administration.amenities().then(setAmenities).catch(() => {})
    api.residents.list().then(setResidents).catch(() => {})
  }, [])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (!selectedPeriodId) {
      setCharges([])
      return
    }
    api.administration.expenses.charges(selectedPeriodId).then(setCharges).catch(() => {})
  }, [selectedPeriodId])

  const handlePayCharge = async (chargeId: string) => {
    setBusy(true)
    try {
      await api.administration.expenses.payCharge(chargeId)
      if (selectedPeriodId) {
        api.administration.expenses.charges(selectedPeriodId).then(setCharges)
      }
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const handleReservationStatus = async (id: string, status: 'confirmed' | 'cancelled') => {
    setBusy(true)
    try {
      await api.administration.reservations.update(id, { status })
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!docForm.title.trim()) return
    setBusy(true)
    try {
      await api.administration.documents.create(docForm)
      setDocForm({
        title: '',
        category: 'acta',
        url: '',
        description: '',
        bodyText: '',
        requiresSignature: false,
        signatureKind: null,
      })
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const handleVerifyToken = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = verifyToken.trim()
    if (!token) return
    setVerifyError('')
    setVerifiedSig(null)
    try {
      const sig = await api.administration.documents.verifyToken(token)
      setVerifiedSig(sig)
    } catch {
      setVerifyError('Token no encontrado o no válido')
    }
  }

  const handleDeleteDocument = async (id: string) => {
    if (!confirm('¿Eliminar este documento?')) return
    try {
      await api.administration.documents.delete(id)
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    }
  }

  const tabs: { id: Tab; label: string; icon: typeof Receipt }[] = [
    { id: 'expenses', label: 'Gastos comunes', icon: Receipt },
    { id: 'reservations', label: 'Reservas', icon: Calendar },
    { id: 'documents', label: 'Documentos', icon: FileText },
  ]

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">Administración</p>
        <p className="text-sm text-domo-deepblue/60 mt-1">
          {user?.community ?? 'Tu edificio'} — gastos, reservas y documentos
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Cargos pendientes" value={stats.pendingCharges} icon={Receipt} accent />
          <StatCard label="Cargos pagados" value={stats.paidCharges} icon={Check} />
          <StatCard
            label="Monto por cobrar"
            value={formatMoney(stats.totalChargesAmount)}
            icon={Building2}
          />
          <StatCard label="Reservas pendientes" value={stats.pendingReservations} icon={Calendar} />
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-domo-deepblue/10 pb-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              tab === id
                ? 'bg-domo-cobalt text-white'
                : 'text-domo-deepblue/70 hover:bg-domo-cobalt/10'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'expenses' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-domo-deepblue">Períodos</h3>
              <button
                type="button"
                onClick={() => setExpenseModalOpen(true)}
                className="btn-primary text-sm px-3 py-2 gap-1"
              >
                <Plus className="w-4 h-4" />
                Nuevo
              </button>
            </div>
            <ul className="space-y-2">
              {periods.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedPeriodId(p.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl border transition-colors ${
                      selectedPeriodId === p.id
                        ? 'border-domo-cobalt bg-domo-cobalt/10'
                        : 'border-domo-deepblue/10 hover:border-domo-cobalt/30'
                    }`}
                  >
                    <p className="font-semibold text-domo-deepblue">{p.label}</p>
                    <p className="text-xs text-domo-deepblue/50 mt-1">
                      Vence {p.dueDate} · {formatMoney(p.amountPerUnit)}/depto
                    </p>
                    <p className="text-xs text-domo-cobalt mt-1">
                      {p.chargesPaid}/{p.chargesTotal} pagados
                    </p>
                  </button>
                </li>
              ))}
            </ul>
            {periods.length === 0 && (
              <p className="text-sm text-domo-deepblue/50 text-center py-8">Crea el primer período de gasto común.</p>
            )}
          </div>

          <div className="lg:col-span-2 glass-panel overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-domo-deepblue/10 bg-domo-softwhite/80">
                  <th className="text-left px-4 py-3 font-bold">Unidad</th>
                  <th className="text-left px-4 py-3 font-bold">Monto</th>
                  <th className="text-left px-4 py-3 font-bold">Estado</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {charges.map((c) => (
                  <tr key={c.id} className="border-b border-domo-deepblue/5">
                    <td className="px-4 py-3 font-medium">Depto {c.unitNumber}</td>
                    <td className="px-4 py-3">{formatMoney(c.amount)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-bold ${
                          c.status === 'paid' ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      >
                        {statusLabel[c.status] ?? c.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {c.status !== 'paid' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handlePayCharge(c.id)}
                          className="text-xs font-bold text-domo-cobalt hover:underline"
                        >
                          Marcar pagado
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!selectedPeriodId && (
              <p className="text-center py-10 text-domo-deepblue/50">Selecciona un período.</p>
            )}
            {selectedPeriodId && charges.length === 0 && (
              <p className="text-center py-10 text-domo-deepblue/50">Sin cargos en este período.</p>
            )}
          </div>
        </div>
      )}

      {tab === 'reservations' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setReservationModalOpen(true)}
              disabled={amenities.length === 0}
              className="btn-primary text-sm px-4 py-2.5 gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Nueva reserva
            </button>
          </div>
          <div className="glass-panel overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-domo-deepblue/10 bg-domo-softwhite/80">
                  <th className="text-left px-4 py-3 font-bold">Espacio</th>
                  <th className="text-left px-4 py-3 font-bold hidden sm:table-cell">Residente</th>
                  <th className="text-left px-4 py-3 font-bold">Horario</th>
                  <th className="text-left px-4 py-3 font-bold">Estado</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {reservations.map((r) => (
                  <tr key={r.id} className="border-b border-domo-deepblue/5">
                    <td className="px-4 py-3 font-semibold text-domo-deepblue">{r.amenityName}</td>
                    <td className="px-4 py-3 hidden sm:table-cell text-domo-deepblue/70">
                      {r.residentName ?? '—'}
                      {r.unitNumber && (
                        <span className="text-xs block text-domo-cobalt">Depto {r.unitNumber}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {new Date(r.startsAt).toLocaleString('es-CL', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                      {' — '}
                      {new Date(r.endsAt).toLocaleTimeString('es-CL', { timeStyle: 'short' })}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-bold text-domo-cobalt">
                        {statusLabel[r.status] ?? r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {r.status === 'pending' && (
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleReservationStatus(r.id, 'confirmed')}
                            className="p-2 rounded-lg hover:bg-emerald-500/10 text-emerald-600"
                            title="Confirmar"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleReservationStatus(r.id, 'cancelled')}
                            className="p-2 rounded-lg hover:bg-red-500/10 text-red-600"
                            title="Cancelar"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {reservations.length === 0 && (
              <p className="text-center py-10 text-domo-deepblue/50">No hay reservas registradas.</p>
            )}
          </div>
        </div>
      )}

      {tab === 'documents' && (
        <div className="space-y-6">
          <form
            onSubmit={handleVerifyToken}
            className="glass-panel p-4 flex flex-wrap items-end gap-3"
          >
            <div className="flex-1 min-w-[200px]">
              <label className="text-xs font-bold uppercase text-domo-cobalt flex items-center gap-1">
                <Search className="w-3.5 h-3.5" />
                Verificar token de firma
              </label>
              <input
                placeholder="DSK-YYMMDD-XXXX"
                value={verifyToken}
                onChange={(e) => setVerifyToken(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-lg border border-domo-deepblue/10 text-sm font-mono outline-none focus:border-domo-cobalt"
              />
            </div>
            <button type="submit" className="btn-primary py-2 px-4 text-sm">
              Verificar
            </button>
            {verifyError && <p className="text-sm text-red-600 w-full">{verifyError}</p>}
            {verifiedSig && (
              <div className="w-full p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-sm">
                <p className="font-semibold text-emerald-800">{verifiedSig.signerName}</p>
                <p className="text-xs text-secondary mt-1">
                  {verifiedSig.residentName}
                  {verifiedSig.unitNumber ? ` · Depto ${verifiedSig.unitNumber}` : ''} ·{' '}
                  {new Date(verifiedSig.signedAt).toLocaleString('es-CL')}
                </p>
                <p className="text-xs mt-1">{signatureKindLabel[verifiedSig.signatureKind]}</p>
              </div>
            )}
          </form>

          <div className="grid lg:grid-cols-3 gap-6">
            <form onSubmit={handleAddDocument} className="glass-panel p-5 space-y-4 h-fit">
              <h3 className="font-bold text-domo-deepblue flex items-center gap-2">
                <FileText className="w-5 h-5 text-domo-cobalt" />
                Agregar documento
              </h3>
              <input
                required
                placeholder="Título"
                value={docForm.title}
                onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-domo-deepblue/10 text-sm outline-none focus:border-domo-cobalt"
              />
              <select
                value={docForm.category}
                onChange={(e) => setDocForm({ ...docForm, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-domo-deepblue/10 text-sm outline-none focus:border-domo-cobalt"
              >
                <option value="acta">Acta</option>
                <option value="reglamento">Reglamento</option>
                <option value="financiero">Financiero</option>
                <option value="general">General</option>
              </select>
              <input
                placeholder="URL del archivo (opcional)"
                value={docForm.url}
                onChange={(e) => setDocForm({ ...docForm, url: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-domo-deepblue/10 text-sm outline-none focus:border-domo-cobalt"
              />
              <textarea
                placeholder="Descripción breve (opcional)"
                value={docForm.description ?? ''}
                onChange={(e) => setDocForm({ ...docForm, description: e.target.value })}
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-domo-deepblue/10 text-sm outline-none focus:border-domo-cobalt resize-none"
              />
              <textarea
                placeholder="Texto del reglamento o cláusulas (visible al firmar)"
                value={docForm.bodyText ?? ''}
                onChange={(e) => setDocForm({ ...docForm, bodyText: e.target.value })}
                rows={4}
                className="w-full px-3 py-2 rounded-lg border border-domo-deepblue/10 text-sm outline-none focus:border-domo-cobalt resize-none"
              />
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!docForm.requiresSignature}
                  onChange={(e) =>
                    setDocForm({
                      ...docForm,
                      requiresSignature: e.target.checked,
                      signatureKind: e.target.checked
                        ? docForm.signatureKind ?? 'acknowledgment'
                        : null,
                    })
                  }
                />
                Requiere firma o acuse de lectura
              </label>
              {docForm.requiresSignature && (
                <select
                  value={docForm.signatureKind ?? 'acknowledgment'}
                  onChange={(e) =>
                    setDocForm({
                      ...docForm,
                      signatureKind: e.target.value as 'acknowledgment' | 'signature',
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-domo-deepblue/10 text-sm outline-none focus:border-domo-cobalt"
                >
                  <option value="acknowledgment">Acuse de lectura («leí y acepto»)</option>
                  <option value="signature">Firma manuscrita + aceptación</option>
                </select>
              )}
              <button type="submit" disabled={busy} className="w-full btn-primary py-2.5 text-sm justify-center">
                Guardar
              </button>
            </form>

            <ul className="lg:col-span-2 space-y-2">
              {documents.map((d) => (
                <li
                  key={d.id}
                  className="glass-panel flex items-center justify-between gap-3 px-4 py-3 flex-wrap"
                >
                  <div className="flex-1 min-w-[200px]">
                    <p className="font-semibold text-domo-deepblue">{d.title}</p>
                    <p className="text-xs text-domo-deepblue/50 capitalize">
                      {d.category} · {new Date(d.createdAt).toLocaleDateString('es-CL')}
                    </p>
                    {d.requiresSignature && d.signatureKind && (
                      <p className="text-xs text-domo-cobalt mt-1 flex items-center gap-1">
                        {d.signatureKind === 'signature' ? (
                          <PenLine className="w-3 h-3" />
                        ) : (
                          <FileText className="w-3 h-3" />
                        )}
                        {signatureKindLabel[d.signatureKind]}
                      </p>
                    )}
                    {d.requiresSignature && (
                      <p className="text-xs text-secondary mt-1">
                        {d.signaturesCount} / {d.residentsTotal} firmas
                      </p>
                    )}
                    {d.url && d.url !== '#' && (
                      <a
                        href={d.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-domo-cobalt hover:underline"
                      >
                        Ver enlace
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {d.requiresSignature && (
                      <button
                        type="button"
                        onClick={() => setSignaturesDoc(d)}
                        className="p-2 rounded-lg hover:bg-domo-cobalt/10 text-domo-cobalt"
                        title="Ver firmas"
                      >
                        <Users className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteDocument(d.id)}
                      className="p-2 rounded-lg hover:bg-red-500/10 text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
              {documents.length === 0 && (
                <p className="text-center py-10 text-domo-deepblue/50 glass-panel">
                  Agrega actas, reglamentos o reportes con firma opcional.
                </p>
              )}
            </ul>
          </div>
        </div>
      )}

      {signaturesDoc && (
        <DocumentSignaturesPanel
          document={signaturesDoc}
          open={!!signaturesDoc}
          onClose={() => setSignaturesDoc(null)}
        />
      )}

      <ExpensePeriodModal
        open={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        onSaved={load}
      />
      <ReservationFormModal
        open={reservationModalOpen}
        amenities={amenities}
        residents={residents}
        onClose={() => setReservationModalOpen(false)}
        onSaved={load}
      />
    </div>
  )
}
