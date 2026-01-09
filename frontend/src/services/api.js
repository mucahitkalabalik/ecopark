import axios from 'axios'

// Use Vite env variable VITE_API_URL to point to backend
const baseURL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' }
})

// REQUEST INTERCEPTOR
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// RESPONSE INTERCEPTOR
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      // Cache temizle
      localStorage.clear()
      sessionStorage.clear()

      // Login sayfasına yönlendir
      window.location.href = '/login'
    }

    return Promise.reject(error)
  }
)

export default api