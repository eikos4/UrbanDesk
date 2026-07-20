import { useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'

/** Notificaciones web para residentes (avisos del edificio) */
export function useResidentWebPush() {
  const { user, isAuthenticated } = useAuth()
  const seenRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'resident') return
    if (!('Notification' in window)) return

    const poll = async () => {
      try {
        if (Notification.permission === 'default') {
          await Notification.requestPermission()
        }
        if (Notification.permission !== 'granted') return

        const list = await api.dashboard.notifications.list()
        for (const n of list) {
          if (n.read || seenRef.current.has(n.id)) continue
          seenRef.current.add(n.id)
          new Notification(n.title || 'UrbanDesk', {
            body: n.message || 'Nuevo aviso de tu edificio',
            tag: n.id,
            icon: '/favicon.svg',
          })
        }
      } catch {
        /* offline */
      }
    }

    poll()
    const id = window.setInterval(poll, 90_000)
    return () => window.clearInterval(id)
  }, [isAuthenticated, user?.role])
}
