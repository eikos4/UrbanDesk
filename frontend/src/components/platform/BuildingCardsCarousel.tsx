import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Building, BuildingStatus } from '../../types/platform'
import { BuildingVerticalCard } from './BuildingVerticalCard'

const MD_BREAKPOINT = 768

function chunk<T>(items: T[], size: number): T[][] {
  if (size <= 0) return []
  const pages: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    pages.push(items.slice(i, i + size))
  }
  return pages
}

type BuildingCardsCarouselProps = {
  buildings: Building[]
  planLabels: Record<string, string>
  statusLabels: Record<BuildingStatus, string>
  statusStyles: Record<BuildingStatus, string>
  onEdit: (building: Building) => void
  onDelete: (building: Building) => void
  onViewMetrics?: (building: Building) => void
  deletingId: string | null
}

export function BuildingCardsCarousel({
  buildings,
  planLabels,
  statusLabels,
  statusStyles,
  onEdit,
  onDelete,
  onViewMetrics,
  deletingId,
}: BuildingCardsCarouselProps) {
  const [page, setPage] = useState(0)
  const [perView, setPerView] = useState(2)

  useEffect(() => {
    const update = () => setPerView(window.innerWidth >= MD_BREAKPOINT ? 2 : 1)
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const pages = useMemo(() => chunk(buildings, perView), [buildings, perView])
  const pageCount = pages.length

  useEffect(() => {
    setPage(0)
  }, [buildings, perView])

  useEffect(() => {
    if (pageCount === 0) {
      setPage(0)
      return
    }
    if (page >= pageCount) setPage(pageCount - 1)
  }, [page, pageCount])

  const goPrev = useCallback(() => {
    setPage((p) => Math.max(0, p - 1))
  }, [])

  const goNext = useCallback(() => {
    setPage((p) => Math.min(pageCount - 1, p + 1))
  }, [pageCount])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goPrev()
      if (e.key === 'ArrowRight') goNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goPrev, goNext])

  if (buildings.length === 0) return null

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-domo-deepblue/55">
        <p>
          Vista en tarjetas ·{' '}
          <span className="font-semibold text-domo-deepblue">{perView}</span> por pantalla
        </p>
        <p className="font-medium text-domo-deepblue/70">
          {page + 1} / {pageCount}
        </p>
      </div>

      <div className="relative">
        {pageCount > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              disabled={page === 0}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 -translate-x-1/2 hidden sm:flex w-11 h-11 items-center justify-center rounded-full bg-white border border-domo-deepblue/10 shadow-lg text-domo-cobalt hover:bg-domo-cobalt hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
              aria-label="Edificios anteriores"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={page >= pageCount - 1}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 translate-x-1/2 hidden sm:flex w-11 h-11 items-center justify-center rounded-full bg-white border border-domo-deepblue/10 shadow-lg text-domo-cobalt hover:bg-domo-cobalt hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
              aria-label="Siguientes edificios"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        <div className="overflow-hidden rounded-2xl px-0 sm:px-6">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${page * 100}%)` }}
          >
            {pages.map((slide, slideIndex) => (
              <div
                key={slideIndex}
                className="min-w-full grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 py-1"
              >
                {slide.map((b) => (
                  <BuildingVerticalCard
                    key={b.id}
                    building={b}
                    planLabel={planLabels[b.plan] ?? b.plan}
                    statusLabel={statusLabels[b.status]}
                    statusClass={statusStyles[b.status]}
                    onEdit={() => onEdit(b)}
                    onDelete={() => onDelete(b)}
                    onViewMetrics={onViewMetrics ? () => onViewMetrics(b) : undefined}
                    deleting={deletingId === b.id}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {pageCount > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            {pages.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPage(i)}
                className={`h-2 rounded-full transition-all ${
                  i === page ? 'w-8 bg-domo-cobalt' : 'w-2 bg-domo-deepblue/20 hover:bg-domo-cobalt/40'
                }`}
                aria-label={`Ir a página ${i + 1}`}
              />
            ))}
          </div>
        )}

        <div className="flex sm:hidden justify-center gap-3 mt-4">
          <button
            type="button"
            onClick={goPrev}
            disabled={page === 0}
            className="btn-primary text-sm px-4 py-2 disabled:opacity-40"
          >
            Anterior
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={page >= pageCount - 1}
            className="btn-primary text-sm px-4 py-2 disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  )
}
