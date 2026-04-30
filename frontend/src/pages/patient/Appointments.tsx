import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

export default function Appointments() {
  const [upcoming, setUpcoming] = useState<any[]>([])
  const [past, setPast] = useState<any[]>([])

  useEffect(() => {
    // Mock data
    setUpcoming([
      {
        id: 1,
        doctorName: 'Dr. Ravi',
        specialty: 'General Cardiology',
        time: '2:00 PM',
        timeIn: 'In 45 mins',
        date: 'Today',
      }
    ])

    setPast([
      {
        id: 2,
        doctorName: 'Dr. Sarah Chen',
        specialty: 'Reason: Fever',
        date: '12 Jan',
        status: 'Completed',
      },
      {
        id: 3,
        doctorName: 'Dr. James Smith',
        specialty: 'Reason: Check-up',
        date: '5 Jan',
        status: 'Completed',
      }
    ])
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-16 pb-20">
      {/* Top App Bar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 h-16 bg-white border-b border-gray-200 shadow-sm">
        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
          👤
        </div>
        <h1 className="text-xl font-bold text-blue-700">MedCore</h1>
        <button className="p-2 hover:bg-gray-100 rounded-full transition">
          🔔
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-6 px-4 py-6 w-full max-w-md mx-auto">
        {/* Upcoming Section */}
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-bold text-gray-900">Upcoming</h2>
          
          {upcoming.length === 0 ? (
            <div className="bg-white rounded-lg p-4 text-gray-600 text-center">No upcoming appointments</div>
          ) : (
            upcoming.map((apt) => (
              <div key={apt.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 flex flex-col gap-4 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-blue-400"></div>
                
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span className="bg-gray-100 text-blue-600 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                      📅 {apt.date}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-2xl font-bold text-blue-600">{apt.time}</span>
                    <span className="block text-sm text-gray-600">{apt.timeIn}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-2xl border-2 border-blue-200">
                    👨‍⚕️
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{apt.doctorName}</h3>
                    <p className="text-sm text-gray-600">{apt.specialty}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button className="flex-1 bg-blue-600 text-white font-medium py-3 rounded-lg hover:bg-blue-700 transition text-sm flex items-center justify-center gap-2">
                    ✓ Check In
                  </button>
                  <button className="w-12 h-12 bg-gray-100 text-blue-600 rounded-lg hover:bg-gray-200 transition flex items-center justify-center text-lg">
                    📍
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

        {/* Past Appointments Section */}
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-bold text-gray-900">Past Appointments</h2>
          
          <div className="flex flex-col gap-3">
            {past.length === 0 ? (
              <div className="bg-white rounded-lg p-4 text-gray-600 text-center">No past appointments</div>
            ) : (
              past.map((apt) => (
                <div key={apt.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 flex flex-col gap-3">
                  <div className="flex justify-between items-center border-b border-gray-200 pb-3">
                    <div className="flex items-center gap-2 text-gray-600 text-sm font-medium">
                      📅 {apt.date}
                    </div>
                    <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-medium">
                      {apt.status}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div className="flex flex-col">
                      <span className="font-medium text-gray-900">{apt.doctorName}</span>
                      <span className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                        🩺 {apt.specialty}
                      </span>
                    </div>
                    <button className="bg-gray-100 text-blue-600 font-medium px-4 py-2 rounded-lg hover:bg-gray-200 transition text-sm">
                      View Details
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 py-3 bg-white border-t border-gray-200 shadow-lg rounded-t-3xl" style={{ maxWidth: '100%' }}>
        <Link to="/patient/home" className="flex flex-col items-center justify-center text-gray-500 px-4 py-1 text-xs font-medium gap-1 w-16 hover:text-blue-600 transition">
          <span className="text-2xl">🏠</span>
          <span>Home</span>
        </Link>
        <Link to="/patient/appointments" className="flex flex-col items-center justify-center text-blue-600 bg-blue-50 rounded-lg px-4 py-1 text-xs font-medium gap-1 w-16 hover:bg-blue-100 transition">
          <span className="text-2xl">📅</span>
          <span>Appointments</span>
        </Link>
        <Link to="/patient/reports" className="flex flex-col items-center justify-center text-gray-500 px-4 py-1 text-xs font-medium gap-1 w-16 hover:text-blue-600 transition">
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
