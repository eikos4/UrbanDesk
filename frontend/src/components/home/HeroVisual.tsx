import { Building2, Radio, Shield, Users, Wifi } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import './HeroVisual.css'

const accent = '#1b1bff'

type StatItem = {
  icon: LucideIcon
  label: string
  value: string
  delay: string
  position: string
}

const stats: StatItem[] = [
  {
    icon: Building2,
    label: 'Edificios conectados',
    value: '120+',
    delay: '0.15s',
    position: 'top-[6%] left-[2%] sm:left-[4%]',
  },
  {
    icon: Users,
    label: 'Residentes activos',
    value: '24K+',
    delay: '0.35s',
    position: 'top-[30%] right-[0%] sm:right-[2%]',
  },
  {
    icon: Wifi,
    label: 'Dispositivos IoT',
    value: '1.2K',
    delay: '0.55s',
    position: 'bottom-[26%] left-[0%] sm:left-[6%]',
  },
  {
    icon: Shield,
    label: 'Uptime plataforma',
    value: '99.9%',
    delay: '0.75s',
    position: 'bottom-[8%] right-[2%] sm:right-[8%]',
  },
]

export function HeroVisual() {
  return (
    <div className="hero-visual relative w-full aspect-square max-w-[480px] mx-auto lg:mx-0 lg:ml-auto">
      <div className="absolute inset-[10%] rounded-full bg-domo-cobalt/15 blur-3xl hero-glow-pulse pointer-events-none" />
      <div className="absolute top-1/4 right-0 w-40 h-40 bg-domo-deepblue/10 rounded-full blur-2xl pointer-events-none" />

      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 400" aria-hidden>
        <defs>
          <linearGradient id="heroBuildingGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(27,27,255,0.22)" />
            <stop offset="100%" stopColor="rgba(30,58,95,0.12)" />
          </linearGradient>
          <filter id="heroGlow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Domo / anillos */}
        <ellipse
          cx="200"
          cy="200"
          rx="150"
          ry="70"
          fill="none"
          stroke={accent}
          strokeWidth="0.5"
          opacity="0.1"
          className="hero-dome-line"
          style={{ transformOrigin: '200px 200px' }}
        />
        <circle
          cx="200"
          cy="200"
          r="145"
          fill="none"
          stroke={accent}
          strokeWidth="0.5"
          opacity="0.12"
          className="hero-ring-spin"
          style={{ transformOrigin: '200px 200px' }}
        />
        <circle
          cx="200"
          cy="200"
          r="105"
          fill="none"
          stroke={accent}
          strokeWidth="0.5"
          opacity="0.18"
          className="hero-ring-spin-reverse"
          style={{ transformOrigin: '200px 200px' }}
        />
        <ellipse
          cx="200"
          cy="200"
          rx="95"
          ry="42"
          fill="none"
          stroke={accent}
          strokeWidth="0.5"
          opacity="0.14"
          className="hero-dome-line-slow"
          style={{ transformOrigin: '200px 200px' }}
        />

        {/* Red de datos */}
        <g fill="none" stroke={accent} strokeWidth="1" opacity="0.4">
          <path d="M 115 285 Q 200 95 285 285" className="hero-network-line" />
          <path d="M 165 305 L 200 155 L 235 305" className="hero-network-line-slow" />
          <path d="M 200 155 L 200 88" className="hero-data-flow" />
          <path d="M 140 260 L 260 260" className="hero-data-flow-slow" />
        </g>

        {/* Paquetes de datos */}
        {[
          { cx: 155, cy: 268, delay: '0s' },
          { cx: 200, cy: 200, delay: '0.8s' },
          { cx: 245, cy: 268, delay: '1.6s' },
        ].map((p, i) => (
          <circle
            key={i}
            cx={p.cx}
            cy={p.cy}
            r="4"
            fill={accent}
            className="hero-data-packet"
            style={{ animationDelay: p.delay }}
          />
        ))}

        {/* Nodos */}
        {[
          [115, 285],
          [200, 155],
          [285, 285],
          [200, 88],
        ].map(([cx, cy], i) => (
          <g key={i}>
            <circle
              cx={cx}
              cy={cy}
              r="8"
              fill={accent}
              opacity="0.12"
              className="hero-pulse-node"
              style={{ animationDelay: `${i * 0.35}s` }}
            />
            <circle
              cx={cx}
              cy={cy}
              r="3.5"
              fill={accent}
              className="hero-pulse-dot"
              style={{ animationDelay: `${i * 0.35}s` }}
            />
          </g>
        ))}

        {/* Edificios */}
        <g transform="translate(0, 318)">
          <g className="hero-building" style={{ animationDelay: '0.1s' }}>
            <rect x="68" y="-88" width="48" height="88" fill="url(#heroBuildingGrad)" stroke="rgba(30,58,95,0.25)" strokeWidth="1" rx="2" />
            <line x1="68" y1="-88" x2="116" y2="-88" stroke={accent} strokeWidth="1.5" opacity="0.7" filter="url(#heroGlow)" />
            {[0, 1, 2].map((i) => (
              <rect
                key={i}
                x="80"
                y={-72 + i * 22}
                width="24"
                height="6"
                fill={accent}
                className="hero-window"
                style={{ animationDelay: `${i * 0.25}s` }}
              />
            ))}
          </g>
          <g className="hero-building" style={{ animationDelay: '0.28s' }}>
            <rect x="152" y="-132" width="72" height="132" fill="url(#heroBuildingGrad)" stroke="rgba(27,27,255,0.3)" strokeWidth="1" rx="2" />
            <line x1="152" y1="-132" x2="224" y2="-132" stroke={accent} strokeWidth="2" filter="url(#heroGlow)" />
            {Array.from({ length: 5 }).map((_, i) => (
              <rect
                key={i}
                x="166"
                y={-112 + i * 22}
                width="18"
                height="8"
                fill={accent}
                className="hero-window"
                style={{ animationDelay: `${i * 0.18}s` }}
              />
            ))}
          </g>
          <g className="hero-building" style={{ animationDelay: '0.45s' }}>
            <rect x="258" y="-104" width="54" height="104" fill="url(#heroBuildingGrad)" stroke="rgba(30,58,95,0.25)" strokeWidth="1" rx="2" />
            <line x1="258" y1="-104" x2="312" y2="-104" stroke={accent} strokeWidth="1.5" opacity="0.55" />
            {[0, 1, 2, 3].map((i) => (
              <circle
                key={i}
                cx="285"
                cy={-84 + i * 22}
                r="3"
                fill={accent}
                className="hero-pulse-dot"
                style={{ animationDelay: `${i * 0.3}s` }}
              />
            ))}
          </g>
        </g>

        {/* Hub */}
        <g transform="translate(200, 200)">
          <circle r="32" fill="rgba(27,27,255,0.06)" stroke={accent} strokeWidth="1" opacity="0.4" className="hero-hub-ring" />
          <circle r="16" fill={accent} opacity="0.18" className="hero-pulse-dot" />
        </g>
      </svg>

      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-2xl bg-domo-cobalt/15 border border-domo-cobalt/30 flex items-center justify-center hero-hub-pulse shadow-lg shadow-domo-cobalt/20">
        <Radio className="w-6 h-6 text-domo-cobalt" />
      </div>

      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`hero-stat-card absolute ${stat.position} flex items-center gap-2.5 px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl glass-panel border-domo-cobalt/20 shadow-lg shadow-domo-cobalt/10 max-w-[168px] sm:max-w-[180px]`}
          style={{ animationDelay: stat.delay }}
        >
          <div className="w-9 h-9 rounded-lg bg-domo-cobalt/15 flex items-center justify-center shrink-0 hero-stat-icon">
            <stat.icon className="w-4 h-4 text-domo-cobalt" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs text-domo-graphite leading-tight truncate">{stat.label}</p>
            <p className="text-base sm:text-lg font-bold text-domo-cobalt tracking-tight hero-stat-value">{stat.value}</p>
          </div>
        </div>
      ))}

      {[
        { top: '16%', left: '44%', delay: '0s' },
        { top: '52%', left: '74%', delay: '1.1s' },
        { top: '68%', left: '36%', delay: '2.2s' },
      ].map((p, i) => (
        <span
          key={i}
          className="absolute w-1.5 h-1.5 rounded-full bg-domo-cobalt hero-float-particle"
          style={{ top: p.top, left: p.left, animationDelay: p.delay }}
        />
      ))}
    </div>
  )
}
