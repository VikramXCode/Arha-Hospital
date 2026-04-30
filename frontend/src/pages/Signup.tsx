import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Input from '../components/Input'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'

export default function Signup() {
  const [step, setStep] = useState<'phone' | 'otp' | 'details'>('phone')
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const auth = useAuth()
  const nav = useNavigate()

  const normalizePhone = (value: string) => value.replace(/\D/g, '').slice(0, 10)
  const normalizeOtp = (value: string) => value.replace(/\D/g, '').slice(0, 6)

  const handleCheckPhoneForSignup = async () => {
    try {
      const res = await auth.checkPhone(phone)
      const exists = res.data?.exists
      if (exists) {
        alert('User with this phone already exists. Please login.')
        nav('/login')
      } else {
        // Phone is new, proceed with OTP
        await auth.sendOtp(phone)
        setStep('otp')
      }
    } catch (err) {
      console.error(err)
      alert('Error checking phone')
    }
  }

  const handleVerifyOtp = async () => {
    try {
      await auth.verifyOtp(phone, otp)
      // OTP verified; show details form
      setStep('details')
    } catch (err) {
      console.error(err)
      alert('OTP verification failed')
    }
  }

  const handleCompleteSignup = async () => {
    try {
      await auth.signup(phone, name, password)
      // After signup, immediately log in to get auth token
      await auth.login(phone, password)
      nav('/patient/home')
    } catch (err) {
      console.error(err)
      alert('Signup failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-4">
          <h2 className="text-xl font-semibold">Create Account</h2>
        </div>

        {step === 'phone' && (
          <div className="space-y-3">
            <Input 
              placeholder="Phone" 
              value={phone} 
              onChange={(e) => setPhone(normalizePhone(e.target.value))} 
            />
            <Button onClick={handleCheckPhoneForSignup}>Send OTP</Button>
            <Link to="/login" className="block text-center text-sm text-blue-600">
              Already have an account? Login
            </Link>
          </div>
        )}

        {step === 'otp' && (
          <div className="space-y-3">
            <div className="text-sm text-gray-500 mb-2">Phone: {phone}</div>
            <Input 
              placeholder="OTP code" 
              value={otp} 
              onChange={(e) => setOtp(normalizeOtp(e.target.value))} 
            />
            <Button onClick={handleVerifyOtp}>Verify OTP</Button>
            <button 
              className="text-sm text-blue-600" 
              onClick={() => {
                setStep('phone')
                setOtp('')
              }}
            >
              Back
            </button>
          </div>
        )}

        {step === 'details' && (
          <div className="space-y-3">
            <div className="text-sm text-gray-500 mb-2">Phone: {phone}</div>
            <Input 
              placeholder="Full Name" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
            />
            <Input 
              placeholder="Password" 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
            />
            <Button onClick={handleCompleteSignup}>Create Account</Button>
            <button 
              className="text-sm text-blue-600" 
              onClick={() => setStep('otp')}
            >
              Back
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
