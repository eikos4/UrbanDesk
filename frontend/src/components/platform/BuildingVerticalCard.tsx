import { Building2, Layers, MapPin, Pencil, Trash2, Users } from 'lucide-react'
import { getBuildingImageUrl } from '../../config/buildingImages'
import type { Building } from '../../types/platform'

type BuildingVerticalCardProps = {
  building: Building
  planLabel: string
  statusLabel: string
  statusClass: string
  onEdit: () => void
  onDelete: () => void
  onViewMetrics?: () => void
  deleting: boolean
}

export function BuildingVerticalCard({
  building,
  planLabel,
  statusLabel,
  statusClass,
  onEdit,
  onDelete,
  onViewMetrics,
  deleting,
}: BuildingVerticalCardProps) {
  const imageUrl = getBuildingImageUrl(building)

  return (
    <article className="flex flex-col h-full rounded-2xl border border-domo-deepblue/10 bg-white shadow-[0_12px_40px_rgba(30,58,95,0.08)] overflow-hidden transition-shadow hover:shadow-[0_16px_48px_rgba(27,27,255,0.12)]">
      <div className="relative aspect-[4/5] max-h-[320px] w-full overflow-hidden bg-domo-deepblue/5">
        <img
          src={imageUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-domo-graphite/85 via-domo-graphite/20 to-transparent" />
        <span
          className={`absolute top-4 right-4 inline-flex px-2.5 py-1 rounded-lg text-xs font-bold border backdrop-blur-sm ${statusClass}`}
        >
          {statusLabel}
        </span>
        <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/75">{planLabel}</p>
          <h3 className="text-xl font-bold leading-tight mt-1">{building.name}</h3>
          <p className="flex items-center gap-1.5 text-sm text-white/85 mt-2">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            {building.city}
          </p>
        </div>
      </div>

      <div className="flex flex-col flex-1 p-5 gap-4">
        <p className="text-sm text-domo-deepblue/60 line-clamp-2">{building.address}</p>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-domo-softwhite border border-domo-deepblue/8 px-3 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-domo-deepblue/45">Unidades</p>
            <p className="flex items-center gap-1.5 text-lg font-bold text-domo-deepblue mt-0.5">
              <Building2 className="w-4 h-4 text-domo-cobalt" />
              {building.units}
            </p>
          </div>
          <div className="rounded-xl bg-domo-softwhite border border-domo-deepblue/8 px-3 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-domo-deepblue/45">Residentes</p>
            <p className="flex items-center gap-1.5 text-lg font-bold text-domo-deepblue mt-0.5">
              <Users className="w-4 h-4 text-domo-cobalt" />
              {building.residents}
            </p>
          </div>
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-domo-deepblue/45 mb-2 flex items-center gap-1">
            <Layers className="w-3 h-3" />
            Módulos
          </p>
          <div className="flex flex-wrap gap-1.5">
            {building.modules.slice(0, 4).map((m) => (
              <span
                key={m}
                className="text-[10px] px-2 py-0.5 rounded-md bg-domo-cobalt/10 text-domo-cobalt font-semibold"
              >
                {m}
              </span>
            ))}
            {building.modules.length > 4 && (
              <span className="text-[10px] text-domo-deepblue/50 font-medium">+{building.modules.length - 4}</span>
            )}
          </div>
        </div>

        {building.adminEmail && (
          <p className="text-xs text-domo-deepblue/50 truncate">Admin: {building.adminEmail}</p>
        )}

        <div className="flex gap-2 mt-auto pt-2 border-t border-domo-deepblue/8">
          {onViewMetrics && (
            <button
              type="button"
              onClick={onViewMetrics}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border border-domo-cobalt/25 text-domo-cobalt hover:bg-domo-cobalt/5 transition-colors"
            >
              Ver ficha
            </button>
          )}
          <button
            type="button"
            onClick={onEdit}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-domo-cobalt bg-domo-cobalt/10 hover:bg-domo-cobalt/15 transition-colors"
          >
            <Pencil className="w-4 h-4" />
            Editar
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={deleting}
            className="inline-flex items-center justify-center p-2.5 rounded-xl text-red-600 hover:bg-red-500/10 disabled:opacity-50 transition-colors"
            aria-label="Eliminar edificio"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  )
}
