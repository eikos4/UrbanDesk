import { Loader2, Plus, UserCog, Users } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { UserFormModal } from '../../components/platform/UserFormModal'
import { api } from '../../lib/api'
import type { Building, PlatformUser } from '../../types/platform'

export function PlatformUsers() {
  const [users, setUsers] = useState<PlatformUser[]>([])
  const [buildings, setBuildings] = useState<Building[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(() => {
    api.platform.users.list().then(setUsers).catch(() => {})
    api.platform.buildings.list().then(setBuildings).catch(() => {})
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const toggleActive = async (u: PlatformUser) => {
    if (u.role === 'platform') {
      alert('No puedes desactivar al admin de plataforma desde aquí')
      return
    }
    setBusyId(u.id)
    try {
      await api.platform.users.update(u.id, { active: !u.active })
      load()
    } catch {
      alert('Error al actualizar usuario')
    } finally {
      setBusyId(null)
    }
  }

  const resetPassword = async (u: PlatformUser) => {
    const pwd = prompt('Nueva contraseña:', 'demo123')
    if (!pwd) return
    setBusyId(u.id)
    try {
      await api.platform.users.update(u.id, { password: pwd })
      alert('Contraseña actualizada')
    } catch {
      alert('Error al actualizar contraseña')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">Gestión de accesos</p>
          <p className="text-sm text-domo-deepblue/60 mt-1">
            Administradores de edificio y equipo URBANDESK
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          disabled={buildings.length === 0}
          className="btn-primary text-sm px-4 py-2 gap-1.5 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          Invitar admin
        </button>
      </div>

      <div className="glass-panel overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-domo-deepblue/10 bg-domo-softwhite/80">
              <th className="text-left px-5 py-3 font-bold text-domo-deepblue">Usuario</th>
              <th className="text-left px-5 py-3 font-bold text-domo-deepblue">Rol</th>
              <th className="text-left px-5 py-3 font-bold text-domo-deepblue hidden md:table-cell">Edificio</th>
              <th className="text-left px-5 py-3 font-bold text-domo-deepblue">Estado</th>
              <th className="px-5 py-3 text-right font-bold text-domo-deepblue">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-domo-deepblue/5">
                <td className="px-5 py-4">
                  <p className="font-semibold text-domo-deepblue">{u.name}</p>
                  <p className="text-xs text-domo-deepblue/50">{u.email}</p>
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold ${
                      u.role === 'platform'
                        ? 'bg-domo-cobalt/15 text-domo-cobalt'
                        : 'bg-domo-deepblue/10 text-domo-deepblue'
                    }`}
                  >
                    {u.role === 'platform' ? (
                      <>
                        <UserCog className="w-3 h-3" /> Plataforma
                      </>
                    ) : (
                      <>
                        <Users className="w-3 h-3" /> Edificio
                      </>
                    )}
                  </span>
                </td>
                <td className="px-5 py-4 text-domo-deepblue/70 hidden md:table-cell">
                  {u.buildingName ?? '—'}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`text-xs font-bold ${u.active ? 'text-emerald-600' : 'text-red-600'}`}
                  >
                    {u.active ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    {u.role === 'building' && (
                      <>
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => toggleActive(u)}
                          className="text-xs font-semibold text-domo-cobalt hover:underline disabled:opacity-50"
                        >
                          {busyId === u.id ? (
                            <Loader2 className="w-3 h-3 animate-spin inline" />
                          ) : u.active ? (
                            'Desactivar'
                          ) : (
                            'Activar'
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => resetPassword(u)}
                          className="text-xs font-semibold text-domo-deepblue/60 hover:text-domo-deepblue"
                        >
                          Reset clave
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && (
          <p className="text-center py-12 text-domo-deepblue/50">No hay usuarios registrados.</p>
        )}
      </div>

      <UserFormModal
        open={modalOpen}
        buildings={buildings}
        onClose={() => setModalOpen(false)}
        onSaved={load}
      />
    </div>
  )
}
