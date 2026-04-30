import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function MedicalTeamDashboard() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-800">Medical Team</h2>
          <p className="text-sm text-gray-500 mt-2">{user?.name || 'Team Lead'}</p>
        </div>
        <nav className="mt-8 space-y-2 px-4">
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-indigo-50 font-medium">📊 Dashboard</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-indigo-50">🔬 Lab Results</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-indigo-50">📋 Reports</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-indigo-50">📈 Analytics</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-indigo-50">⚙️ Settings</Link>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        {/* Topbar */}
        <div className="bg-white shadow-md px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Medical Team Dashboard</h1>
          <div className="flex items-center gap-4">
            <button className="p-2 rounded-lg hover:bg-gray-100">🔔</button>
            <button className="px-4 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100">Logout</button>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {/* Stats Cards */}
            {[
              { label: 'Pending Tests', value: '34', icon: '🔬' },
              { label: 'Results Processed', value: '89', icon: '✓' },
              { label: 'Critical Alerts', value: '2', icon: '🔴' },
              { label: 'On Duty', value: '12', icon: '👨‍⚕️' },
            ].map((stat, i) => (
              <div key={i} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                <div className="text-3xl mb-2">{stat.icon}</div>
                <p className="text-gray-500 text-sm">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-800 mt-2">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Lab Results & Alerts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Pending Lab Results</h2>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between pb-4 border-b last:border-0">
                    <div>
                      <p className="font-medium text-gray-800">Test #{2000 + i}</p>
                      <p className="text-sm text-gray-500">Blood Work Panel - Expected in 2h</p>
                    </div>
                    <button className="px-3 py-1 text-sm bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200">View</button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Critical Alerts</h2>
              <div className="space-y-3">
                {[
                  { severity: 'High', msg: 'Patient #456 - Abnormal ECG reading' },
                  { severity: 'Medium', msg: 'Lab inventory: Reagent low' },
                ].map((alert, i) => (
                  <div key={i} className={`p-3 rounded-lg border-l-4 ${alert.severity === 'High' ? 'bg-red-50 border-red-500' : 'bg-yellow-50 border-yellow-500'}`}>
                    <p className={`font-medium ${alert.severity === 'High' ? 'text-red-800' : 'text-yellow-800'}`}>{alert.msg}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
