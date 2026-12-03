import { createContext, useContext, useMemo, useState } from 'react'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.current())
  const value = useMemo(
    () => ({
      user,
      isAdmin: user?.role === 'admin',
      login: async (data) => setUser(await authService.login(data)),
      register: async (data) => setUser(await authService.register(data)),
      updateProfile: async (patch) => setUser(await authService.update(patch)),
      logout: async () => {
        await authService.logout()
        setUser(null)
      },
    }),
    [user],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
