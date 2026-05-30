/** Skyline animado en líneas — rediseño futurista minimalista */
export function LoginCityscape() {
  const accentTurquoise = '#00B8B8'
  const accentWhite = '#F5F7FA'

  return (
    <div className="login-cityscape absolute inset-0 overflow-hidden bg-domo-graphite">
      {/* Glows de fondo */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-domo-turquoise/10 rounded-full blur-[120px] mix-blend-screen animate-pulse" style={{ animationDuration: '8s' }} />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-domo-deepblue/40 rounded-full blur-[100px]" />

      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(245,247,250,0.03)" strokeWidth="1" />
          </pattern>
          <linearGradient id="buildingGrad1" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(0,184,184,0.15)" />
            <stop offset="100%" stopColor="rgba(30,58,95,0.8)" />
          </linearGradient>
          <linearGradient id="buildingGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(245,247,250,0.05)" />
            <stop offset="100%" stopColor="rgba(44,47,54,0.9)" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Malla de fondo */}
        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* Abstract Buildings */}
        <g transform="translate(0, 550)">
          {/* Building 1 */}
          <g className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <rect x="100" y="-200" width="80" height="200" fill="url(#buildingGrad2)" stroke="rgba(245,247,250,0.1)" strokeWidth="1" />
            <line x1="100" y1="-200" x2="180" y2="-200" stroke={accentTurquoise} strokeWidth="2" filter="url(#glow)" />
            {Array.from({ length: 6 }).map((_, i) => (
              <rect key={i} x="120" y={-180 + i * 25} width="40" height="4" fill={accentTurquoise} opacity="0.2" />
            ))}
          </g>

          {/* Building 2 (Main) */}
          <g className="animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <rect x="240" y="-350" width="120" height="350" fill="url(#buildingGrad1)" stroke="rgba(0,184,184,0.3)" strokeWidth="1" />
            <line x1="240" y1="-350" x2="360" y2="-350" stroke={accentTurquoise} strokeWidth="3" filter="url(#glow)" />
            <path d="M 300 -350 L 300 -400" stroke={accentTurquoise} strokeWidth="1" />
            <circle cx="300" cy="-400" r="3" fill={accentTurquoise} filter="url(#glow)" className="animate-pulse" />
            
            {Array.from({ length: 10 }).map((_, i) => (
              <g key={i}>
                <rect x="260" y={-320 + i * 30} width="20" height="12" fill={accentTurquoise} opacity={0.1 + Math.random() * 0.3} />
                <rect x="320" y={-320 + i * 30} width="20" height="12" fill={accentTurquoise} opacity={0.1 + Math.random() * 0.3} />
              </g>
            ))}
          </g>

          {/* Building 3 */}
          <g className="animate-fade-in" style={{ animationDelay: '0.6s' }}>
            <rect x="420" y="-280" width="90" height="280" fill="url(#buildingGrad2)" stroke="rgba(245,247,250,0.1)" strokeWidth="1" />
            <line x1="420" y1="-280" x2="510" y2="-280" stroke={accentWhite} opacity="0.5" strokeWidth="2" />
            {Array.from({ length: 8 }).map((_, i) => (
              <circle key={i} cx="465" cy={-250 + i * 30} r="4" fill={accentTurquoise} opacity="0.3" />
            ))}
          </g>
          
          {/* Building 4 */}
          <g className="animate-fade-in" style={{ animationDelay: '0.8s' }}>
            <rect x="560" y="-150" width="100" height="150" fill="url(#buildingGrad1)" stroke="rgba(0,184,184,0.2)" strokeWidth="1" />
            <line x1="560" y1="-150" x2="660" y2="-150" stroke={accentTurquoise} strokeWidth="2" filter="url(#glow)" />
          </g>
        </g>

        {/* Conexiones de red (IoT / Smart) */}
        <g stroke={accentTurquoise} strokeWidth="1" opacity="0.4" fill="none" strokeDasharray="4 4" className="animate-pulse" style={{ animationDuration: '4s' }}>
          <path d="M 140 300 Q 220 150 300 150 T 465 250 T 610 350" />
          <circle cx="140" cy="300" r="4" fill={accentTurquoise} />
          <circle cx="300" cy="150" r="4" fill={accentTurquoise} />
          <circle cx="465" cy="250" r="4" fill={accentTurquoise} />
          <circle cx="610" cy="350" r="4" fill={accentTurquoise} />
        </g>
      </svg>
    </div>
  )
}
