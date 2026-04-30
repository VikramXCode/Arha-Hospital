import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function AdminDashboard() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-800">Admin</h2>
          <p className="text-sm text-gray-500 mt-2">{user?.name || 'Admin User'}</p>
        </div>
        <nav className="mt-8 space-y-2 px-4">
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-red-50 font-medium">📊 Dashboard</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-red-50">👥 Users</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-red-50">🏥 Departments</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-red-50">💰 Billing</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-red-50">📈 Analytics</Link>
          <Link to="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-red-50">⚙️ Settings</Link>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        {/* Topbar */}
        <div className="bg-white shadow-md px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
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
              { label: 'Total Users', value: '1,234', icon: '👥' },
              { label: 'Active Sessions', value: '156', icon: '🟢' },
              { label: 'System Health', value: '99.8%', icon: '💚' },
              { label: 'Revenue', value: '$45.2K', icon: '💰' },
            ].map((stat, i) => (
              <div key={i} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                <div className="text-3xl mb-2">{stat.icon}</div>
                <p className="text-gray-500 text-sm">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-800 mt-2">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* System Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Recent Activities</h2>
              <div className="space-y-3">
                {[
                  { action: 'New user registered', time: '5 min ago' },
                  { action: 'System backup completed', time: '30 min ago' },
                  { action: 'Database optimization', time: '1 hour ago' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 pb-3 border-b last:border-0">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    <div>
                      <p className="text-gray-800">{item.action}</p>
                      <p className="text-xs text-gray-500">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Department Status</h2>
              <div className="space-y-4">
                {['General', 'Cardiology', 'Orthopedics', 'Neurology'].map((dept, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <p className="text-gray-700">{dept}</p>
                    <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-green-500 rounded-full" style={{width: `${75 + Math.random() * 25}%`}}></div>
                    </div>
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
