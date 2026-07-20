import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

type ModalPortalProps = {
  open: boolean
  children: ReactNode
  lockScroll?: boolean
}

/** Renderiza modales en document.body (evita bugs de transform en ancestros). */
export function ModalPortal({ open, children, lockScroll = true }: ModalPortalProps) {
  useEffect(() => {
    if (!open || !lockScroll) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open, lockScroll])

  if (!open) return null
  return createPortal(children, document.body)
}
