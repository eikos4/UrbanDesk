import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, ApiError } from '../lib/api'
import { getAuthToken, setAuthToken } from '../lib/authStorage'
import type { AuthUser, UserRole } from '../types/auth'

interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  loading: boolean
  login: (email: string, password: string, role: UserRole) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

/** Cuentas demo (solo referencia en UI de login) */
export const demoAccounts = {
  platform: { email: 'super@URBANDESK.cl', password: 'demo123' },
  building: { email: 'admin@edificio.cl', password: 'demo123' },
  reception: { email: 'recepcion@edificio.cl', password: 'demo123' },
  resident: { email: 'residente@domo.cl', password: 'demo123' },
} as const

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  const bootstrap = useCallback(async () => {
    const token = getAuthToken()
    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }
    try {
      const { user: me } = await api.auth.me()
      setUser(me)
    } catch {
      setAuthToken(null)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    bootstrap()
  }, [bootstrap])

  const login = useCallback(async (email: string, password: string, role: UserRole) => {
    try {
      const { token, user: authUser } = await api.auth.login({ email, password, role })
      setAuthToken(token)
      setUser(authUser)
    } catch (err) {
      if (err instanceof ApiError) throw new Error(err.message)
      throw new Error('No se pudo conectar con el servidor. ¿Está corriendo el backend?')
    }
  }, [])

  const logout = useCallback(() => {
    setAuthToken(null)
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    const token = getAuthToken()
    if (!token) return
    try {
      const { user: me } = await api.auth.me()
      setUser(me)
    } catch {
      /* ignore */
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
