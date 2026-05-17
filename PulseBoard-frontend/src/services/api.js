// src/services/api.js
import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api'

const api = axios.create({
  baseURL: BASE,
  timeout: 15000,
})

// ── REQUEST: attach access token ─────────────────────────────────
api.interceptors.request.use(
  cfg => {
    const token = localStorage.getItem('pb_access')
    if (token) cfg.headers.Authorization = `Bearer ${token}`
    return cfg
  },
  err => Promise.reject(err)
)

// ── RESPONSE: handle 401 with silent token refresh ───────────────
let isRefreshing = false
let waitingQueue = []   // requests that arrived while refresh was in progress

const drainQueue = (err, newToken = null) => {
  waitingQueue.forEach(({ resolve, reject }) =>
    err ? reject(err) : resolve(newToken)
  )
  waitingQueue = []
}

api.interceptors.response.use(
  res => res,   // pass through successful responses unchanged

  async err => {
    const original = err.config
    const status   = err.response?.status

    // Only handle 401, and don't retry refresh requests themselves
    if (status !== 401 || original._retry) {
      return Promise.reject(err)
    }

    original._retry = true

    // If a refresh is already in flight, queue this request
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        waitingQueue.push({ resolve, reject })
      }).then(newToken => {
        original.headers.Authorization = `Bearer ${newToken}`
        return api(original)
      })
    }

    isRefreshing = true
    const storedRefresh = localStorage.getItem('pb_refresh')

    if (!storedRefresh) {
      // No refresh token → must log in again
      const { useAuthStore } = await import('../store/authStore')
      useAuthStore.getState().logout()
      window.location.href = '/login'
      return Promise.reject(err)
    }

    try {
      const res = await axios.post(`${BASE}/auth/refresh/`, {
        refresh: storedRefresh
      })
      const { access, refresh: newRefresh } = res.data

      // Update store + storage
      const { useAuthStore } = await import('../store/authStore')
      useAuthStore.getState().setTokens(access, newRefresh)

      // Drain waiting queue with new token
      drainQueue(null, access)

      // Retry original request
      original.headers.Authorization = `Bearer ${access}`
      return api(original)

    } catch (refreshErr) {
      // Refresh failed → session expired, force login
      drainQueue(refreshErr)
      const { useAuthStore } = await import('../store/authStore')
      useAuthStore.getState().logout()
      window.location.href = '/login'
      return Promise.reject(refreshErr)

    } finally {
      isRefreshing = false
    }
  }
)

export default api