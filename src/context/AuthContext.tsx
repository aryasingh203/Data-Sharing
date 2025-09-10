import React, { createContext, useContext, useMemo, useState } from 'react'

type Role = 'Admin' | 'Contributor' | 'Viewer'

type User = {
  id: string
  name: string
  org: string
  role: Role
}

type AuthContextValue = {
  user: User | null
  login: (name: string, org: string, role: Role) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)

  const login = (name: string, org: string, role: Role) => {
    const id = `${org}-${name}`.replace(/\s+/g, '-').toLowerCase()
    setUser({ id, name, org, role })
  }

  const logout = () => setUser(null)

  const value = useMemo(() => ({ user, login, logout }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
