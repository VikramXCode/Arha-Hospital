import React from 'react'
import { Link } from 'react-router-dom'

const mockReports = [
  { id: 'r1', title: 'Blood Test Results', date: '2026-04-15', type: 'Lab Report', status: 'Normal' },
  { id: 'r2', title: 'X-Ray Chest', date: '2026-03-20', type: 'Imaging', status: 'Normal' },
  { id: 'r3', title: 'ECG Report', date: '2026-02-28', type: 'Cardiac', status: 'Reviewed' },
  { id: 'r4', title: 'Blood Pressure Log', date: '2026-02-15', type: 'Vitals', status: 'Normal' },
]

export default function Reports() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-16 pb-20">
      {/* Top App Bar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 h-16 bg-white border-b border-gray-200 shadow-sm">
        <Link to="/patient/home" className="text-blue-600 text-2xl">←</Link>
        <h1 className="text-xl font-bold text-blue-700">Medical Reports</h1>
        <div className="w-8"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-6 px-4 py-6 w-full max-w-md mx-auto">
        <h2 className="text-2xl font-bold text-gray-900">Your Medical Reports</h2>
        
        <div className="flex flex-col gap-3">
          {mockReports.length === 0 ? (
            <div className="bg-white rounded-lg p-6 text-center text-gray-600">
              No medical reports available
            </div>
          ) : (
            mockReports.map((report) => (
              <div key={report.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{report.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">📅 {report.date}</p>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    report.status === 'Normal' 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-blue-100 text-blue-700'
                  }`}>
                    {report.status}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">📋 {report.type}</span>
                  <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                    View Report →
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 py-3 bg-white border-t border-gray-200 shadow-lg rounded-t-3xl" style={{ maxWidth: '100%' }}>
        <Link to="/patient/home" className="flex flex-col items-center justify-center text-gray-500 px-4 py-1 text-xs font-medium gap-1 w-16 hover:text-blue-600 transition">
          <span className="text-2xl">🏠</span>
          <span>Home</span>
        </Link>
        <Link to="/patient/appointments" className="flex flex-col items-center justify-center text-gray-500 px-4 py-1 text-xs font-medium gap-1 w-16 hover:text-blue-600 transition">
          <span className="text-2xl">📅</span>
          <span>Appointments</span>
        </Link>
        <Link to="/patient/reports" className="flex flex-col items-center justify-center text-blue-600 bg-blue-50 rounded-lg px-4 py-1 text-xs font-medium gap-1 w-16 hover:bg-blue-100 transition">
          <span className="text-2xl">📄</span>
          <span>Reports</span>
        </Link>
        <Link to="#" className="flex flex-col items-center justify-center text-gray-500 px-4 py-1 text-xs font-medium gap-1 w-16 hover:text-blue-600 transition">
          <span className="text-2xl">👤</span>
          <span>Profile</span>
        </Link>
      </nav>
    </div>
  )
}
