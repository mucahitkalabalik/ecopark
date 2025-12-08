import { defineStore } from 'pinia'
import api from '../services/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null,
    user: JSON.parse(localStorage.getItem('user') || 'null') || null,
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
    username: (state) => state.user?.name || ''
  },
  actions: {
    async login(email, password) {
      try {
        const res = await api.post('/auth/login', { email, password })
        const { token, user } = res.data
        this.token = token
        this.user = user
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
        return { ok: true }
      } catch (err) {
        return { ok: false, message: err.response?.data?.message || err.message }
      }
    },
    logout() {
      this.token = null
      this.user = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
  }
})
