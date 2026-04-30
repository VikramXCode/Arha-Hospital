import api from './api'

export const checkPhone = async (phone: string) => {
  return api.post('/auth/check-phone', { phone: phone.replace(/\D/g, '').slice(0, 10) })
}

export const login = async (phone: string, password: string) => {
  return api.post('/auth/login', { phone: phone.replace(/\D/g, '').slice(0, 10), password })
}

export const sendOtp = async (phone: string) => {
  return api.post('/auth/send-otp', { phone: phone.replace(/\D/g, '').slice(0, 10) })
}

export const verifyOtp = async (phone: string, otp: string) => {
  return api.post('/auth/verify-otp', {
    phone: phone.replace(/\D/g, '').slice(0, 10),
    otp: otp.replace(/\D/g, '').slice(0, 6),
  })
}

export const signup = async (phone: string, name: string, password: string) => {
  return api.post('/auth/signup', {
    phone: phone.replace(/\D/g, '').slice(0, 10),
    name,
    password,
  })
}
