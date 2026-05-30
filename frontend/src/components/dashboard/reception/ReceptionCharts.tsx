interface DonutSegment {
  label: string
  value: number
  color: string
}

interface DonutChartProps {
  segments: DonutSegment[]
  size?: number
  centerLabel?: string
  centerSub?: string
}

export function DonutChart({ segments, size = 100, centerLabel, centerSub }: DonutChartProps) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1
  const r = 36
  const c = 2 * Math.PI * r
  let offset = 0

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 100 100" className="-rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
        {segments.map((seg) => {
          const len = (seg.value / total) * c
          const dash = `${len} ${c - len}`
          const el = (
            <circle
              key={seg.label}
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth="10"
              strokeDasharray={dash}
              strokeDashoffset={-offset}
              strokeLinecap="round"
            />
          )
          offset += len
          return el
        })}
      </svg>
      {(centerLabel || centerSub) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          {centerLabel && <span className="text-lg font-bold text-white leading-none">{centerLabel}</span>}
          {centerSub && <span className="text-[9px] text-white/45 mt-0.5">{centerSub}</span>}
        </div>
      )}
    </div>
  )
}

interface SparkLineProps {
  values: number[]
  className?: string
}

export function SparkLine({ values, className = '' }: SparkLineProps) {
  const max = Math.max(...values, 1)
  const w = 200
  const h = 48
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1 || 1)) * w
      const y = h - (v / max) * (h - 8) - 4
      return `${x},${y}`
    })
    .join(' ')

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={`w-full h-12 ${className}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(27,79,255,0.35)" />
          <stop offset="100%" stopColor="rgba(27,79,255,0)" />
        </linearGradient>
      </defs>
      <polygon points={`0,${h} ${points} ${w},${h}`} fill="url(#sparkFill)" />
      <polyline points={points} fill="none" stroke="#4d8bff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
