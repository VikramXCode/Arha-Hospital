import React from 'react'
import { Link } from 'react-router-dom'

const sample = {
  id: 'p1',
  doctor: 'Dr. Ravi',
  date: '2026-04-15',
  specialty: 'Cardiology Specialist',
  medicines: [
    { name: 'Paracetamol', dose: '500mg', frequency: 'Twice a day', timing: 'Morning & Night', afterFood: true },
    { name: 'Amoxicillin', dose: '250mg', frequency: 'Thrice a day', timing: 'Morning, Afternoon & Night', afterFood: true },
    { name: 'Aspirin', dose: '100mg', frequency: 'Once a day', timing: 'Morning', afterFood: false },
  ],
  notes: 'Take medications with water. Avoid skipping doses. Consult if any side effects occur.'
}

export default function Prescription() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-16 pb-20">
      {/* Top App Bar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 h-16 bg-white border-b border-gray-200 shadow-sm">
        <Link to="/patient/home" className="text-blue-600 text-2xl">←</Link>
        <h1 className="text-xl font-bold text-blue-700">Full Prescription</h1>
        <div className="w-8"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-6 px-4 py-6 w-full max-w-md mx-auto">
        {/* Prescription Header */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-2xl">
              👨‍⚕️
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{sample.doctor}</h3>
              <p className="text-sm text-gray-600">{sample.specialty}</p>
              <p className="text-xs text-gray-500 mt-1">📅 Issued on {sample.date}</p>
            </div>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">Active Prescription</span>
            <button className="text-blue-600 hover:text-blue-700 font-medium">🔄 Refill</button>
          </div>
        </div>

        {/* Medications */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-bold text-gray-900">Medications</h2>
          
          <div className="flex flex-col gap-3">
            {sample.medicines.map((med, index) => (
              <div key={index} className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{med.name}</h3>
                    <p className="text-sm text-gray-600 font-medium">{med.dose}</p>
                  </div>
                  <span className="bg-blue-100 text-blue-700 text-xs px-2.5 py-1 rounded-full font-medium">
                    {med.frequency}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-600">⏰ Timing:</span>
                    <span className="text-gray-900">{med.timing}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-600">🍽️ After Food:</span>
                    <span className="text-gray-900">{med.afterFood ? '✓ Yes' : '✗ No'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Important Notes */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex flex-col gap-2">
          <div className="flex items-start gap-2">
            <span className="text-lg mt-0.5">⚠️</span>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">Important Notes</h3>
              <p className="text-sm text-gray-700">{sample.notes}</p>
            </div>
          </div>
        </div>

        {/* Additional Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex flex-col gap-3">
          <h3 className="font-semibold text-gray-900">📋 General Instructions</h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>Do not exceed recommended dosage</span>
            </li>
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>Store medicines in a cool, dry place</span>
            </li>
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>Avoid alcohol during the course</span>
            </li>
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>Report any allergic reactions immediately</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button className="flex-1 border border-gray-300 text-gray-700 font-medium py-3 rounded-lg hover:bg-gray-50 transition">
            🖨️ Print
          </button>
          <button className="flex-1 bg-blue-600 text-white font-medium py-3 rounded-lg hover:bg-blue-700 transition">
            💾 Download PDF
          </button>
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
