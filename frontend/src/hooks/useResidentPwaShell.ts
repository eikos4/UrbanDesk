import { useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

const RESIDENT_VIEWPORT =
  'width=device-width, initial-scale=1, maximum-scale=1, minimum-scale=1, user-scalable=no, viewport-fit=cover'

const DEFAULT_VIEWPORT = 'width=device-width, initial-scale=1.0'

/** En perfil residente: sensación app (sin zoom) y barra de estado móvil */
export function useResidentPwaShell() {
  const { user } = useAuth()
  const isResident = user?.role === 'resident'

  useEffect(() => {
    const meta = document.querySelector('meta[name="viewport"]')
    if (!meta) return
    meta.setAttribute('content', isResident ? RESIDENT_VIEWPORT : DEFAULT_VIEWPORT)
    document.documentElement.classList.toggle('resident-app-shell', isResident)
    return () => {
      meta.setAttribute('content', DEFAULT_VIEWPORT)
      document.documentElement.classList.remove('resident-app-shell')
    }
  }, [isResident])
}
