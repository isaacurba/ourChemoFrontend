import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { authService } from '../services/authService'
import { parseApiError } from '../services/apiClient'
import type {
  AuthSession,
  LoginChemistRequest,
  RegisterChemistRequest,
  RegisterChemistResponse,
} from '../types/api'
import { normalizeUsername } from '../utils/format'
import { storage } from '../utils/storage'

interface AuthContextValue {
  session: AuthSession | null
  isAuthenticated: boolean
  login: (payload: LoginChemistRequest) => Promise<AuthSession>
  register: (payload: RegisterChemistRequest) => Promise<RegisterChemistResponse>
  logout: () => Promise<{ backendSynced: boolean; warning?: string }>
  clearLocalSession: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => storage.getAuth())

  const login = useCallback(async (payload: LoginChemistRequest): Promise<AuthSession> => {
    const normalizedUserName = normalizeUsername(payload.userName)
    const response = await authService.login({
      userName: normalizedUserName,
      password: payload.password,
    })

    const fullName = storage.getKnownFullName(response.userName || normalizedUserName)
    const nextSession: AuthSession = {
      userName: response.userName || normalizedUserName,
      fullName,
      loggedIn: response.loggedIn,
      loggedInAt: new Date().toISOString(),
    }
    storage.setAuth(nextSession)
    setSession(nextSession)
    return nextSession
  }, [])

  const register = useCallback(
    async (payload: RegisterChemistRequest): Promise<RegisterChemistResponse> => {
      const response = await authService.register({
        userName: normalizeUsername(payload.userName),
        password: payload.password,
        fullName: payload.fullName.trim(),
      })
      storage.setKnownFullName(response.userName, response.fullName)
      return response
    },
    [],
  )

  const clearLocalSession = useCallback(() => {
    storage.setAuth(null)
    setSession(null)
  }, [])

  const logout = useCallback(async (): Promise<{ backendSynced: boolean; warning?: string }> => {
    const currentUser = session?.userName
    if (!currentUser) {
      clearLocalSession()
      return { backendSynced: true }
    }

    try {
      await authService.logout({ userName: currentUser })
      clearLocalSession()
      return { backendSynced: true }
    } catch (error) {
      const parsed = parseApiError(error)
      // Always clear local session so the user is never trapped signed in on the client.
      clearLocalSession()
      if (parsed.status === 401 || parsed.status === 404) {
        return { backendSynced: true }
      }
      return {
        backendSynced: false,
        warning: parsed.message,
      }
    }
  }, [clearLocalSession, session?.userName])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session?.userName && session.loggedIn),
      login,
      register,
      logout,
      clearLocalSession,
    }),
    [session, login, register, logout, clearLocalSession],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
