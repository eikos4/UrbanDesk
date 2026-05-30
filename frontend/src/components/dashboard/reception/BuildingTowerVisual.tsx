import { useMemo } from 'react'

interface BuildingTowerVisualProps {
  floors: number
  selectedFloor: number
  onSelectFloor: (floor: number) => void
}

export function BuildingTowerVisual({ floors, selectedFloor, onSelectFloor }: BuildingTowerVisualProps) {
  const floorList = useMemo(() => {
    const list: number[] = []
    for (let f = floors; f >= 1; f -= 1) list.push(f)
    if (!list.includes(0)) list.push(0) // PB
    return list.slice(0, 14)
  }, [floors])

  return (
    <div className="relative flex gap-4 h-full min-h-[320px]">
      <div className="flex-1 relative rounded-2xl overflow-hidden border border-[#1b4fff]/20 bg-gradient-to-b from-[#0d1525] to-[#070b12]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_80%,rgba(27,79,255,0.25),transparent_60%)]" />
        <div className="absolute inset-0 opacity-30 bg-[linear-gradient(rgba(77,139,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(77,139,255,0.08)_1px,transparent_1px)] bg-[size:24px_24px]" />

        {/* Isometric tower SVG */}
        <svg
          viewBox="0 0 400 420"
          className="absolute inset-0 w-full h-full p-6"
          aria-hidden
        >
          <defs>
            <linearGradient id="towerGlass" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(77,139,255,0.45)" />
              <stop offset="100%" stopColor="rgba(14,116,144,0.2)" />
            </linearGradient>
            <filter id="towerGlow">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* Base */}
          <polygon points="80,380 200,420 320,380 200,340" fill="rgba(20,30,50,0.9)" stroke="rgba(77,139,255,0.4)" />
          {/* Tower body - stacked floors */}
          {Array.from({ length: 12 }).map((_, i) => {
            const y = 340 - i * 22
            const lit = Math.round((selectedFloor / floors) * 12) === i || selectedFloor === i + 1
            return (
              <g key={i}>
                <polygon
                  points={`120,${y} 200,${y + 18} 280,${y} 200,${y - 18}`}
                  fill={lit ? 'url(#towerGlass)' : 'rgba(15,25,45,0.85)'}
                  stroke={lit ? 'rgba(110,168,255,0.9)' : 'rgba(77,139,255,0.25)'}
                  strokeWidth={lit ? 2 : 1}
                  filter={lit ? 'url(#towerGlow)' : undefined}
                />
                {lit &&
                  Array.from({ length: 4 }).map((__, w) => (
                    <rect
                      key={w}
                      x={145 + w * 22}
                      y={y - 8}
                      width={14}
                      height={10}
                      rx={1}
                      fill="rgba(110,168,255,0.5)"
                    />
                  ))}
              </g>
            )
          })}
          {/* Crown */}
          <polygon points="160,80 200,50 240,80 200,110" fill="rgba(27,79,255,0.35)" stroke="rgba(110,168,255,0.6)" />
          <line x1="200" y1="50" x2="200" y2="30" stroke="rgba(110,168,255,0.5)" strokeWidth="2" />
          <circle cx="200" cy="28" r="4" fill="#6ea8ff" className="animate-pulse" />
        </svg>

        <div className="absolute top-3 left-3 flex gap-1">
          <span className="w-7 h-7 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center text-[10px] text-white/50">
            3D
          </span>
        </div>
        <p className="absolute bottom-3 left-4 text-[10px] text-white/40 font-mono">
          Vista en vivo · Piso {selectedFloor === 0 ? 'PB' : selectedFloor}
        </p>
      </div>

      {/* Floor selector */}
      <div className="w-12 shrink-0 flex flex-col gap-0.5 overflow-y-auto max-h-[360px] pr-1 reception-floor-scroll">
        {floorList.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => onSelectFloor(f)}
            className={`py-1.5 rounded-md text-[10px] font-bold transition-all ${
              selectedFloor === f
                ? 'bg-[#1b4fff] text-white shadow-[0_0_12px_rgba(27,79,255,0.5)]'
                : 'text-white/35 hover:text-white/70 hover:bg-white/[0.06]'
            }`}
          >
            {f === 0 ? 'PB' : f}
          </button>
        ))}
      </div>
    </div>
  )
}
