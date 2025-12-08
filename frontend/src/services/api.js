import axios from 'axios'

// Use Vite env variable VITE_API_URL to point to backend (e.g. http://localhost:4000/api)
// Fallback to '/api' so Vite dev proxy can be used.
const baseURL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default api
