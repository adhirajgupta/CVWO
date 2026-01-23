import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { clearUser, getStoredUser, storeUser, type User, USER_KEY } from '../api/auth'

type AuthContextValue = {
  user: User | null
  setUser: (user: User | null) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const isSameUser = (a: User | null, b: User | null) =>
  (a === null && b === null) || (a !== null && b !== null && a.userId === b.userId && a.username === b.username)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(() => getStoredUser())

  const setUser = useCallback((next: User | null) => {
    setUserState((prev) => {
      if (isSameUser(prev, next)) {
        return prev
      }
      if (next) {
        storeUser(next)
      } else {
        clearUser()
      }
      return next
    })
  }, [])

  const logout = useCallback(() => setUser(null), [setUser])

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key && event.key !== USER_KEY) return
      setUser(getStoredUser())
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [setUser])

  const value = useMemo(
    () => ({
      user,
      setUser,
      logout,
    }),
    [user, setUser, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
