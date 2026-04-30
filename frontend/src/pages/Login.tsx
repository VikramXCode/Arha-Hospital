import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Input from '../components/Input'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [step, setStep] = useState<'phone' | 'password' | 'not_found'>('phone')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const auth = useAuth()
  const nav = useNavigate()

  const normalizePhone = (value: string) => value.replace(/\D/g, '').slice(0, 10)

  const handleCheckPhone = async () => {
    try {
      const res = await auth.checkPhone(phone)
      const exists = res.data?.exists
      if (exists) {
        setStep('password')
      } else {
        setStep('not_found')
      }
    } catch (err) {
      alert('Error checking phone')
    }
  }

  const handlePasswordLogin = async () => {
    try {
      await auth.login(phone, password)
      nav('/patient/home')
    } catch (err) {
      console.error(err)
      alert('Login failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-4">
          <h2 className="text-xl font-semibold">Login</h2>
        </div>

        {step === 'phone' && (
          <div className="space-y-3">
            <Input 
              placeholder="Phone" 
              value={phone} 
              onChange={(e) => setPhone(normalizePhone(e.target.value))} 
            />
            <Button onClick={handleCheckPhone}>Continue</Button>
          </div>
        )}

        {step === 'password' && (
          <div className="space-y-3">
            <div className="text-sm text-gray-500 mb-3">Phone: {phone}</div>
            <Input 
              placeholder="Password" 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
            />
            <Button onClick={handlePasswordLogin}>Log in</Button>
            <button 
              className="text-sm text-blue-600" 
              onClick={() => setStep('phone')}
            >
              Back
            </button>
          </div>
        )}

        {step === 'not_found' && (
          <div className="space-y-3">
            <div className="bg-red-50 border border-red-200 p-4 rounded text-red-800 text-sm">
              User with phone {phone} does not exist.
            </div>
            <Link to="/signup" className="block text-center bg-blue-600 text-white py-2 rounded">
              Create Account
            </Link>
            <button 
              className="block w-full text-center text-sm text-blue-600" 
              onClick={() => {
                setStep('phone')
                setPhone('')
              }}
            >
              Try Another Number
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
