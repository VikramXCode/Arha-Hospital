import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const roles = [
  { name: 'Patient', route: '/patient/home', color: 'from-blue-400 to-blue-600' },
  { name: 'Receptionist', route: '/receptionist/dashboard', color: 'from-purple-400 to-purple-600' },
  { name: 'Doctor', route: '/doctor/dashboard', color: 'from-green-400 to-green-600' },
  { name: 'Nurse', route: '/nurse/dashboard', color: 'from-pink-400 to-pink-600' },
  { name: 'Admin', route: '/admin/dashboard', color: 'from-red-400 to-red-600' },
  { name: 'Pharmacy', route: '/pharmacy/dashboard', color: 'from-amber-400 to-amber-600' },
  { name: 'Medical Team', route: '/medical-team/dashboard', color: 'from-indigo-400 to-indigo-600' },
]

export default function DevelopmentLanding() {
  const navigate = useNavigate()
  const { devSetUser } = useAuth()

  const handleRoleSelect = (role: string, route: string) => {
    devSetUser(role)
    navigate(route)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-green-500/10 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-12">
        <div className="max-w-2xl w-full">
          {/* Header Card */}
          <div className="backdrop-blur-lg bg-white/10 border border-white/20 rounded-3xl p-8 mb-12 text-center shadow-2xl">
            <div className="mb-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 mb-4">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 2a1 1 0 011 1v1.022a8 8 0 018 8v2h1a1 1 0 110 2h-1v2a8 8 0 01-8 8v1.022a1 1 0 11-2 0V19a8 8 0 01-8-8v-2H1a1 1 0 110-2h1v-2a8 8 0 018-8V3a1 1 0 011-1z" />
                </svg>
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
              Arha Hospital Management System
            </h1>
            <p className="text-lg text-gray-300 mb-4">Frontend Development Mode</p>
            <p className="text-sm text-gray-400">Select a role to begin UI testing and development</p>
          </div>

          {/* Role Selection Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roles.map((role) => (
              <button
                key={role.name}
                onClick={() => handleRoleSelect(role.name, role.route)}
                className={`group relative overflow-hidden rounded-2xl p-6 text-left transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white`}
              >
                {/* Background gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${role.color} opacity-80 group-hover:opacity-100 transition-opacity`}></div>

                {/* Glassmorphism overlay */}
                <div className="absolute inset-0 backdrop-blur-md bg-white/10"></div>

                {/* Border */}
                <div className="absolute inset-0 border border-white/30 rounded-2xl group-hover:border-white/50 transition-colors"></div>

                {/* Content */}
                <div className="relative z-10">
                  <h3 className="text-xl font-bold text-white mb-2">{role.name}</h3>
                  <p className="text-white/80 text-sm">Dashboard &amp; Content Preview</p>
                  <div className="mt-4 flex items-center text-white/70 group-hover:text-white transition-colors">
                    <span className="text-sm font-medium">Enter Dashboard</span>
                    <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Footer Info */}
          <div className="mt-12 text-center">
            <div className="backdrop-blur-lg bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
              <p className="text-yellow-100 text-sm">
                <span className="font-semibold">🚀 Dev Mode Active</span> - Authentication is bypassed for UI development. This is temporary and for testing only.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
