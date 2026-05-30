import { useEffect, useRef, useState } from 'react'

interface Props {
  onChange: (dataUrl: string | null) => void
  height?: number
}

export function SignaturePad({ onChange, height = 140 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const [empty, setEmpty] = useState(true)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = window.devicePixelRatio || 1
    const w = canvas.offsetWidth
    canvas.width = w * dpr
    canvas.height = height * dpr
    canvas.style.height = `${height}px`
    ctx.scale(dpr, dpr)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, height)
    ctx.strokeStyle = '#1E3A5F'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    setEmpty(true)
    onChange(null)
  }, [height, onChange])

  const getPoint = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    if ('touches' in e) {
      const t = e.touches[0]
      return { x: t.clientX - rect.left, y: t.clientY - rect.top }
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const start = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault()
    drawing.current = true
    const ctx = canvasRef.current?.getContext('2d')
    const p = getPoint(e)
    ctx?.beginPath()
    ctx?.moveTo(p.x, p.y)
  }

  const move = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drawing.current) return
    e.preventDefault()
    const ctx = canvasRef.current?.getContext('2d')
    const p = getPoint(e)
    ctx?.lineTo(p.x, p.y)
    ctx?.stroke()
    setEmpty(false)
    if (canvasRef.current) {
      onChange(canvasRef.current.toDataURL('image/png'))
    }
  }

  const end = () => {
    drawing.current = false
  }

  const clear = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const w = canvas.offsetWidth
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, height)
    setEmpty(true)
    onChange(null)
  }

  return (
    <div className="space-y-2">
      <div className="rounded-lg border-2 border-dashed border-domo-deepblue/20 bg-white overflow-hidden touch-none">
        <canvas
          ref={canvasRef}
          className="w-full block cursor-crosshair"
          onMouseDown={start}
          onMouseMove={move}
          onMouseUp={end}
          onMouseLeave={end}
          onTouchStart={start}
          onTouchMove={move}
          onTouchEnd={end}
        />
      </div>
      <div className="flex justify-between items-center">
        <p className="text-xs text-secondary">Firme con el mouse o el dedo en el recuadro</p>
        <button type="button" onClick={clear} className="text-xs font-semibold text-domo-cobalt hover:underline">
          Limpiar firma
        </button>
      </div>
      {empty && <p className="text-xs text-amber-600">Aún no hay firma en el pad</p>}
    </div>
  )
}
