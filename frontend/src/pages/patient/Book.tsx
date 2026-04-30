import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

export default function Book() {
  const [selectedDoctor, setSelectedDoctor] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [description, setDescription] = useState('')
  const [step, setStep] = useState(1)
  const navigate = useNavigate()

  const doctors = [
    { id: 1, name: 'Dr. Ravi', specialty: 'Cardiology Specialist', availability: '2:00 PM - 5:00 PM' },
    { id: 2, name: 'Dr. Sarah Chen', specialty: 'General Practitioner', availability: '9:00 AM - 1:00 PM' },
    { id: 3, name: 'Dr. James Smith', specialty: 'Orthopedic Surgeon', availability: '10:00 AM - 4:00 PM' },
  ]

  const timeSlots = ['9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '2:00 PM', '2:30 PM', '3:00 PM']

  const handleBookAppointment = async () => {
    // Mock booking logic
    console.log({ selectedDoctor, selectedDate, selectedTime, description })
    navigate('/patient/appointments')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-16 pb-20">
      {/* Top App Bar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 h-16 bg-white border-b border-gray-200 shadow-sm">
        <Link to="/patient/home" className="text-blue-600 text-2xl">←</Link>
        <h1 className="text-xl font-bold text-blue-700">Book Appointment</h1>
        <div className="w-8"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-6 px-4 py-6 w-full max-w-md mx-auto">
        {/* Step Indicator */}
        <div className="flex items-center justify-between">
          <div className={`flex-1 h-1 rounded-full transition ${step >= 1 ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
          <div className="px-2">
            <span className="text-sm font-medium text-gray-700">{step}/3</span>
          </div>
          <div className={`flex-1 h-1 rounded-full transition ${step >= 2 ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
          <div className="px-2">
            <span className="text-sm font-medium text-gray-700"></span>
          </div>
          <div className={`flex-1 h-1 rounded-full transition ${step >= 3 ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
        </div>

        {/* Step 1: Select Doctor */}
        {step === 1 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-gray-900">Select a Doctor</h2>
            <div className="flex flex-col gap-3">
              {doctors.map((doctor) => (
                <button
                  key={doctor.id}
                  onClick={() => {
                    setSelectedDoctor(doctor.name)
                    setStep(2)
                  }}
                  className={`text-left p-4 rounded-lg border-2 transition ${
                    selectedDoctor === doctor.name
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <h3 className="font-semibold text-gray-900">{doctor.name}</h3>
                  <p className="text-sm text-gray-600">{doctor.specialty}</p>
                  <p className="text-xs text-gray-500 mt-2">Available: {doctor.availability}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Select Date & Time */}
        {step === 2 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-gray-900">Select Date & Time</h2>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Preferred Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Preferred Time</label>
              <div className="grid grid-cols-2 gap-2">
                {timeSlots.map((time) => (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={`py-2 px-3 rounded-lg border-2 transition text-sm font-medium ${
                      selectedTime === time
                        ? 'border-blue-600 bg-blue-50 text-blue-600'
                        : 'border-gray-200 bg-white hover:border-blue-300 text-gray-700'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setStep(1)}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
              >
                Back
              </button>
              <button
                onClick={() => selectedDate && selectedTime && setStep(3)}
                disabled={!selectedDate || !selectedTime}
                className="flex-1 px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Confirm & Add Notes */}
        {step === 3 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-gray-900">Confirm Appointment</h2>

            {/* Summary */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex flex-col gap-3">
              <div className="flex justify-between">
                <span className="text-gray-700">Doctor:</span>
                <span className="font-medium text-gray-900">{selectedDoctor}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Date:</span>
                <span className="font-medium text-gray-900">{selectedDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Time:</span>
                <span className="font-medium text-gray-900">{selectedTime}</span>
              </div>
            </div>

            {/* Additional Notes */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Additional Notes (Optional)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your symptoms or reason for visit..."
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                rows={4}
              />
            </div>

            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setStep(2)}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
              >
                Back
              </button>
              <button
                onClick={handleBookAppointment}
                className="flex-1 px-4 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2"
              >
                ✓ Confirm Booking
              </button>
            </div>
          </div>
        )}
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
