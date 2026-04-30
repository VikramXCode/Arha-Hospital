import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function PatientHome() {
  const [appointments, setAppointments] = useState<any[]>([])
  const { user } = useAuth()

  useEffect(() => {
    // Mock data for appointments
    setAppointments([
      { id: 1, doctorName: 'Dr. Ravi', specialty: 'Cardiology Specialist', time: '2:00 PM', date: 'Today' }
    ])
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-16 pb-20">
      {/* Top App Bar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 h-16 bg-white border-b border-gray-200 shadow-sm">
        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
          <span className="text-blue-600 text-lg">👤</span>
        </div>
        <h1 className="text-xl font-bold text-blue-700">MedCore</h1>
        <button className="p-2 hover:bg-gray-100 rounded-full transition">
          🔔
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-4 px-4 py-6 w-full max-w-md mx-auto">
        {/* Welcome Section */}
        <section className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold text-gray-900">Good afternoon, {user?.name?.split(' ')[0] || 'Alex'}.</h2>
          <p className="text-sm text-gray-600">Here is your care update for today.</p>
        </section>

        {/* Status Banner */}
        <section className="bg-white rounded-lg p-4 flex items-start gap-3 border border-gray-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-blue-600"></div>
          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0 text-blue-600">
            👥
          </div>
          <div className="flex flex-col gap-1 pt-1">
            <h3 className="font-semibold text-gray-900">Your turn is coming soon</h3>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
              <p className="text-sm text-gray-600">Only 3 patients remaining</p>
            </div>
          </div>
        </section>

        {/* Active Appointment Card */}
        {appointments.length > 0 && (
          <section className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm flex flex-col gap-4">
            {/* Header */}
            <div className="flex justify-between items-center">
              <div className="bg-gray-100 text-gray-700 flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium">
                <span>📅</span>
                <span>Appointment Today</span>
              </div>
              <button className="text-gray-500 hover:text-gray-700 text-lg">⋮</button>
            </div>

            {/* Doctor Profile */}
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-2xl">
                👨‍⚕️
              </div>
              <div>
                <h3 className="font-bold text-gray-900">{appointments[0].doctorName}</h3>
                <p className="text-sm text-gray-600">{appointments[0].specialty}</p>
              </div>
            </div>

            {/* Time Block */}
            <div className="bg-gray-50 rounded-lg p-4 flex justify-between items-center border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                  ⏰
                </div>
                <span className="text-2xl font-bold text-blue-600">{appointments[0].time}</span>
              </div>
            </div>

            {/* Clinical Instruction */}
            <div className="flex items-start gap-2 bg-blue-50 rounded-lg p-3 border-l-2 border-l-blue-600">
              <span className="text-blue-600 text-lg mt-0.5">ℹ️</span>
              <p className="text-sm text-gray-700">Please arrive 10 minutes before your appointment time.</p>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Link to="/patient/appointments" className="flex-1 bg-gray-100 text-blue-600 font-medium rounded-lg py-3 px-4 text-center hover:bg-gray-200 transition text-sm">
                Reschedule
              </Link>
              <Link to="/patient/book" className="flex-1 bg-blue-600 text-white font-medium rounded-lg py-3 px-4 text-center hover:bg-blue-700 transition text-sm">
                Directions
              </Link>
            </div>
          </section>
        )}

        {/* Current Medication Preview */}
        <section className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-gray-900">Current Medication</h3>
            <span className="text-lg">💊</span>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-200 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
              📋
            </div>
            <div className="flex flex-col">
              <span className="font-medium text-gray-900">Paracetamol 500mg</span>
              <span className="text-sm text-gray-600">Morning & Night • After Food</span>
            </div>
          </div>
          <Link to="/patient/prescription" className="w-full bg-gray-100 text-blue-600 font-medium rounded-lg py-3 px-4 text-center hover:bg-gray-200 transition text-sm border border-gray-200">
            👁️ View Full Prescription
          </Link>
        </section>

        {/* Feedback Section */}
        <section className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">🧠</span>
            <h3 className="font-semibold text-gray-900">How are you feeling so far?</h3>
          </div>
          <div className="flex gap-2 w-full">
            <button className="flex-1 bg-gray-50 hover:bg-gray-100 rounded-lg py-3 px-2 border border-gray-200 transition flex flex-col items-center gap-1 text-xs font-medium">
              <span className="text-lg">😊</span>
              <span className="text-gray-700">Better</span>
            </button>
            <button className="flex-1 bg-gray-50 hover:bg-gray-100 rounded-lg py-3 px-2 border border-gray-200 transition flex flex-col items-center gap-1 text-xs font-medium">
              <span className="text-lg">😐</span>
              <span className="text-gray-700">Same</span>
            </button>
            <button className="flex-1 bg-gray-50 hover:bg-gray-100 rounded-lg py-3 px-2 border border-gray-200 transition flex flex-col items-center gap-1 text-xs font-medium">
              <span className="text-lg">😞</span>
              <span className="text-gray-700">Worse</span>
            </button>
          </div>
        </section>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 py-3 bg-white border-t border-gray-200 shadow-lg rounded-t-3xl max-w-md mx-auto" style={{ maxWidth: '100%' }}>
        <Link to="/patient/home" className="flex flex-col items-center justify-center text-blue-600 bg-blue-50 rounded-lg px-4 py-1 text-xs font-medium gap-1 w-16 hover:bg-blue-100 transition">
          <span className="text-2xl">🏠</span>
          <span>Home</span>
        </Link>
        <Link to="/patient/appointments" className="flex flex-col items-center justify-center text-gray-500 px-4 py-1 text-xs font-medium gap-1 w-16 hover:text-blue-600 transition">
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
