import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth, DEV_BYPASS_AUTH } from '../context/AuthContext'

const ProtectedRoute: React.FC<{ children: React.ReactNode; role?: string }> = ({ children, role }) => {
  const { user } = useAuth()
  
  // In dev mode, bypass auth checks
  if (DEV_BYPASS_AUTH) {
    return <>{children}</>
  }
  
  if (!user) return <Navigate to="/login" />
  if (role && user.role !== role) return <Navigate to="/login" />
  return <>{children}</>
}

export default ProtectedRoute
