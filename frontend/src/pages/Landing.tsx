import React from 'react'
import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-semibold">Welcome to Arha</h1>
          <p className="text-gray-500">Patient portal for appointments and reports</p>
        </div>

        <div className="space-y-4">
          <Link to="/login" className="block text-center bg-blue-600 text-white py-3 rounded">Log in</Link>
          <Link to="/signup" className="block text-center border border-gray-200 py-3 rounded">Sign up</Link>
        </div>
      </div>
    </div>
  )
}
