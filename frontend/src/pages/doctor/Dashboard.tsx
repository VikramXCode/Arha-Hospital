import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function DoctorDashboard() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-800">Doctor</h2>
          <p className="text-sm text-gray-500 mt-2">{user?.name || 'Dr. User'}</p>
        </div>
        <nav className="mt-8 space-y-2 px-4">
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-green-50 font-medium">📊 Dashboard</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-green-50">👨‍⚕️ Consultations</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-green-50">📋 Patients</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-green-50">📝 Prescriptions</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-green-50">📊 Reports</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-green-50">⚙️ Settings</Link>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        {/* Topbar */}
        <div className="bg-white shadow-md px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Doctor Dashboard</h1>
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
              { label: 'Total Patients', value: '156', icon: '👥' },
              { label: 'Consultations Today', value: '8', icon: '👨‍⚕️' },
              { label: 'Pending Reports', value: '3', icon: '📋' },
              { label: 'Completed', value: '18', icon: '✅' },
            ].map((stat, i) => (
              <div key={i} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                <div className="text-3xl mb-2">{stat.icon}</div>
                <p className="text-gray-500 text-sm">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-800 mt-2">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Today's Consultations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Today's Consultations</h2>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4 pb-4 border-b last:border-0">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">👤</div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">Patient {i}</p>
                      <p className="text-sm text-gray-500">10:{String(30 + i * 15).padStart(2, '0')} AM</p>
                    </div>
                    <button className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200">View</button>
                  </div>
                ))}
              </div>
            </div>

            {/* Pending Tasks */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Pending Tasks</h2>
              <div className="space-y-3">
                {[
                  'Review lab results for patient #142',
                  'Complete discharge summary',
                  'Approve prescription requests',
                ].map((task, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <input type="checkbox" className="mt-1" />
                    <p className="text-gray-700">{task}</p>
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
