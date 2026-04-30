import React, { createContext, useContext, useEffect, useState } from 'react'
import * as authService from '../services/auth'

// Dev mode flag for UI development
const DEV_BYPASS_AUTH = import.meta.env.MODE === 'development'

type User = { id: string; name: string; role?: string } | null

type AuthContextType = {
  user: User
  setUser: (u: User) => void
  devSetUser: (role: string, name?: string) => void
  checkPhone: (phone: string) => Promise<any>
  login: (phone: string, password: string) => Promise<any>
  sendOtp: (phone: string) => Promise<any>
  verifyOtp: (phone: string, otp: string) => Promise<any>
  signup: (phone: string, name: string, password: string) => Promise<any>
  logout: () => void
  isDevMode: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(null)

  useEffect(() => {
    // optionally fetch current user from /me if available
  }, [])

  const checkPhone = (phone: string) => authService.checkPhone(phone)
  const login = async (phone: string, password: string) => {
    const res = await authService.login(phone, password)
    setUser(res.data.user || { id: 'me', name: res.data.name, role: 'PATIENT' })
    return res
  }
  const sendOtp = (phone: string) => authService.sendOtp(phone)
  const verifyOtp = async (phone: string, code: string) => {
    const res = await authService.verifyOtp(phone, code)
    setUser(res.data.user || { id: 'me', name: res.data.name || 'You', role: 'PATIENT' })
    return res
  }
  const signup = async (phone: string, name: string, password: string) => {
    const res = await authService.signup(phone, name, password)
    setUser(res.data.user || { id: 'me', name, role: 'PATIENT' })
    return res
  }
  const logout = () => {
    setUser(null)
    window.location.href = '/login'
  }

  // Dev mode: set user with a specific role for testing
  const devSetUser = (role: string, name?: string) => {
    if (DEV_BYPASS_AUTH) {
      setUser({ id: 'dev-' + role, name: name || role.charAt(0).toUpperCase() + role.slice(1).toLowerCase(), role })
    }
  }

  return (
    <AuthContext.Provider value={{ user, setUser, devSetUser, checkPhone, login, sendOtp, verifyOtp, signup, logout, isDevMode: DEV_BYPASS_AUTH }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

export { DEV_BYPASS_AUTH }
