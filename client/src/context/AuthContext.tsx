import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { authApi, TOKEN_KEY } from '../lib/api'
import type { AuthConfig, UserRecord } from '../lib/types'

interface AuthContextValue {
  user: UserRecord | null
  config: AuthConfig | null
  /** True while we restore the session on first load. */
  loading: boolean
  /** Persist a token + user (used by demo login and OAuth redirect). */
  login: (token: string, user: UserRecord) => void
  logout: () => void
  /** Re-fetch the current user (e.g. after credits change). */
  refreshUser: () => Promise<void>
  /** Optimistically update the cached user (e.g. new credit balance). */
  setUser: (user: UserRecord) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<UserRecord | null>(null)
  const [config, setConfig] = useState<AuthConfig | null>(null)
  const [loading, setLoading] = useState(true)

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUserState(null)
  }, [])

  const login = useCallback((token: string, nextUser: UserRecord) => {
    localStorage.setItem(TOKEN_KEY, token)
    setUserState(nextUser)
  }, [])

  const refreshUser = useCallback(async () => {
    try {
      const fresh = await authApi.me()
      setUserState(fresh)
    } catch {
      logout()
    }
  }, [logout])

  // On mount: load feature flags + restore the session if a token exists.
  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const cfg = await authApi.getConfig()
        if (active) setConfig(cfg)
      } catch {
        /* server might be down — handled at the UI layer */
      }

      const token = localStorage.getItem(TOKEN_KEY)
      if (token) {
        try {
          const fresh = await authApi.me()
          if (active) setUserState(fresh)
        } catch {
          localStorage.removeItem(TOKEN_KEY)
        }
      }
      if (active) setLoading(false)
    })()
    return () => {
      active = false
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, config, loading, login, logout, refreshUser, setUser: setUserState }),
    [user, config, loading, login, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
