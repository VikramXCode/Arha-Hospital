import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:3000',
  withCredentials: true,
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status
    if (status === 401) {
      window.location.href = '/login'
      return Promise.reject(err)
    }
    if (status === 403) {
      alert('Access denied')
      return Promise.reject(err)
    }
    if (status === 400) {
      const data = err.response.data
      // simple handling: show first message
      const msg = data?.message || 'Validation error'
      alert(msg)
      return Promise.reject(err)
    }
    return Promise.reject(err)
  }
)

export default api
