import { Link } from 'react-router-dom'

interface LogoProps {
  to?: string
  size?: 'sm' | 'md'
  variant?: 'light' | 'auto' | 'onDark'
}

export function Logo({ to = '/', size = 'md', variant = 'auto' }: LogoProps) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10'
  const textSize = size === 'sm' ? 'text-base' : 'text-lg'
  const onDark = variant === 'onDark'
  const forceLight = variant === 'light'

  const content = (
    <div className="flex items-center gap-3">
      <div
        className={`${iconSize} rounded-xl bg-domo-cobalt flex items-center justify-center shrink-0`}
        style={{ boxShadow: '0 0 20px rgba(27, 27, 255, 0.25)' }}
      >
        <span className="w-2 h-2 rounded-full bg-domo-black" />
      </div>
      <div>
        <span
          className={`font-bold tracking-tight ${textSize} ${
            onDark
              ? 'text-white'
              : forceLight
                ? 'text-domo-black'
                : 'text-domo-black dark:text-domo-softwhite'
          }`}
        >
          URBANDESK
        </span>
        <p
          className={`text-[10px] font-medium tracking-widest uppercase leading-none mt-0.5 ${
            onDark
              ? 'text-white/55'
              : forceLight
                ? 'text-domo-black/70'
                : 'text-domo-black/70 dark:text-domo-softwhite/65'
          }`}
        >
          Tecnología
        </p>
      </div>
    </div>
  )

  if (to) {
    return (
      <Link to={to} className="hover:opacity-90 transition-opacity">
        {content}
      </Link>
    )
  }

  return content
}
