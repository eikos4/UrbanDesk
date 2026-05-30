import { Loader2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type {
  Building,
  BuildingFormData,
  BuildingPlan,
  BuildingStatus,
  ModuleDefinition,
  PlanDefinition,
} from '../../types/platform'

const emptyForm = (): BuildingFormData => ({
  name: '',
  address: '',
  city: 'Santiago',
  units: 50,
  plan: 'smart',
  status: 'trial',
  adminEmail: '',
  modules: [],
  adminName: '',
  adminPassword: '',
})

interface BuildingFormModalProps {
  open: boolean
  building: Building | null
  plans: PlanDefinition[]
  modules: ModuleDefinition[]
  onClose: () => void
  onSaved: () => void
}

export function BuildingFormModal({
  open,
  building,
  plans,
  modules,
  onClose,
  onSaved,
}: BuildingFormModalProps) {
  const isEdit = !!building
  const [form, setForm] = useState<BuildingFormData>(emptyForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    if (building) {
      setForm({
        name: building.name,
        address: building.address,
        city: building.city,
        units: building.units,
        plan: building.plan,
        status: building.status,
        adminEmail: building.adminEmail,
        modules: [...building.modules],
      })
    } else {
      const defaultPlan = plans.find((p) => p.id === 'smart') ?? plans[0]
      setForm({
        ...emptyForm(),
        modules: defaultPlan ? [...defaultPlan.defaultModules] : [],
      })
    }
  }, [open, building, plans])

  const applyPlanDefaults = (planId: BuildingPlan) => {
    const plan = plans.find((p) => p.id === planId)
    if (plan && !isEdit) {
      setForm((f) => ({ ...f, plan: planId, modules: [...plan.defaultModules] }))
    } else {
      setForm((f) => ({ ...f, plan: planId }))
    }
  }

  const toggleModule = (moduleId: string) => {
    setForm((f) => ({
      ...f,
      modules: f.modules.includes(moduleId)
        ? f.modules.filter((m) => m !== moduleId)
        : [...f.modules, moduleId],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const payload = { ...form }
      if (isEdit) {
        delete payload.adminName
        delete payload.adminPassword
        await api.platform.buildings.update(building!.id, payload)
      } else {
        await api.platform.buildings.create(payload)
      }
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl modal-panel shadow-2xl border border-domo-cobalt/15">
        <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b border-domo-deepblue/10 dark:border-white/10 bg-inherit">
          <h2 className="text-lg font-bold text-domo-deepblue">
            {isEdit ? 'Editar edificio' : 'Nuevo edificio'}
          </h2>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-domo-cobalt/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 px-3 py-2 rounded-lg">
              {error}
            </p>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="sm:col-span-2">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Nombre</span>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              />
            </label>
            <label>
              <span className="text-xs font-bold text-domo-deepblue uppercase">Ciudad</span>
              <input
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              />
            </label>
            <label>
              <span className="text-xs font-bold text-domo-deepblue uppercase">Unidades</span>
              <input
                type="number"
                min={1}
                value={form.units}
                onChange={(e) => setForm({ ...form, units: Number(e.target.value) })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              />
            </label>
            <label className="sm:col-span-2">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Dirección</span>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              />
            </label>
            <label>
              <span className="text-xs font-bold text-domo-deepblue uppercase">Plan</span>
              <select
                value={form.plan}
                onChange={(e) => applyPlanDefaults(e.target.value as BuildingPlan)}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="text-xs font-bold text-domo-deepblue uppercase">Estado</span>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as BuildingStatus })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              >
                <option value="active">Activo</option>
                <option value="trial">Trial</option>
                <option value="suspended">Suspendido</option>
              </select>
            </label>
            <label className="sm:col-span-2">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Email admin edificio</span>
              <input
                type="email"
                value={form.adminEmail}
                onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              />
            </label>
          </div>

          {!isEdit && (
            <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-domo-deepblue/10">
              <label>
                <span className="text-xs font-bold text-domo-deepblue uppercase">Nombre admin (opcional)</span>
                <input
                  value={form.adminName ?? ''}
                  onChange={(e) => setForm({ ...form, adminName: e.target.value })}
                  className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
                />
              </label>
              <label>
                <span className="text-xs font-bold text-domo-deepblue uppercase">Clave inicial (opcional)</span>
                <input
                  type="password"
                  value={form.adminPassword ?? ''}
                  onChange={(e) => setForm({ ...form, adminPassword: e.target.value })}
                  placeholder="demo123"
                  className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
                />
              </label>
            </div>
          )}

          <div>
            <span className="text-xs font-bold text-domo-deepblue uppercase">Módulos activos</span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {modules.map((m) => (
                <label
                  key={m.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer text-sm ${
                    form.modules.includes(m.id)
                      ? 'border-domo-cobalt bg-domo-cobalt/10 text-domo-cobalt'
                      : 'border-domo-deepblue/10 text-domo-deepblue/70'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form.modules.includes(m.id)}
                    onChange={() => toggleModule(m.id)}
                    className="rounded border-domo-cobalt text-domo-cobalt"
                  />
                  {m.name}
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-domo-deepblue/15 font-semibold text-domo-deepblue"
            >
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="flex-1 btn-primary py-3 justify-center">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : isEdit ? 'Guardar' : 'Crear edificio'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
