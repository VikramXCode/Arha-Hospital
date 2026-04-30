import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function PharmacyDashboard() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-800">Pharmacy</h2>
          <p className="text-sm text-gray-500 mt-2">{user?.name || 'Pharmacist'}</p>
        </div>
        <nav className="mt-8 space-y-2 px-4">
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-amber-50 font-medium">📋 Dashboard</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-amber-50">💊 Prescriptions</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-amber-50">📦 Inventory</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-amber-50">📊 Reports</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-amber-50">⚙️ Settings</Link>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        {/* Topbar */}
        <div className="bg-white shadow-md px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Pharmacy Dashboard</h1>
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
              { label: 'Pending Prescriptions', value: '23', icon: '💊' },
              { label: 'Dispensed Today', value: '156', icon: '✓' },
              { label: 'Low Stock Items', value: '8', icon: '⚠️' },
              { label: 'Revenue', value: '$8.2K', icon: '💰' },
            ].map((stat, i) => (
              <div key={i} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                <div className="text-3xl mb-2">{stat.icon}</div>
                <p className="text-gray-500 text-sm">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-800 mt-2">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Pending Prescriptions */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Pending Prescriptions</h2>
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center justify-between pb-4 border-b last:border-0">
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">Prescription #{1000 + i}</p>
                    <p className="text-sm text-gray-500">Patient: John Doe | 3 medications</p>
                  </div>
                  <button className="px-4 py-2 bg-amber-100 text-amber-700 rounded hover:bg-amber-200">Dispense</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
