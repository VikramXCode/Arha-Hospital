import api from './api'

export const getAppointments = async () => {
  return api.get('/appointments')
}

export const getAppointmentStatus = async (id: string) => {
  return api.get(`/appointments/${id}/status`) 
}

export const createAppointment = async (payload: any) => {
  return api.post('/appointments', payload)
}
