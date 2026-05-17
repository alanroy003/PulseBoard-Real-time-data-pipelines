// src/hooks/useAppBoot.js
import { useEffect } from 'react'
import { useAuthStore } from '../store/authStore'
import api from '../services/api'

/**
 * Runs exactly once when the app first mounts.
 *
 * What it does:
 * 1. If no stored token → mark boot done, show app unauthenticated.
 * 2. If stored token exists → call /auth/me/ to verify it's still valid.
 *    - Valid → populate user object in store (handles page refresh).
 *    - Invalid/expired → the Axios interceptor tries refresh automatically.
 *      If refresh also fails → logout() is called → boot done.
 */
export function useAppBoot() {
  const { accessToken, login, logout, setBooting } = useAuthStore()

  useEffect(() => {
    if (!accessToken) {
      setBooting(false)
      return
    }

    api.get('/auth/me/')
      .then(res => {
        // Token is valid — refresh user data (in case it changed)
        const storedRefresh = localStorage.getItem('pb_refresh')
        login(accessToken, storedRefresh ?? '', res.data)
        setBooting(false)
      })
      .catch(() => {
        // Token invalid and refresh also failed (handled by interceptor)
        // By the time catch runs, interceptor has already called logout()
        setBooting(false)
      })
  }, [])  // ← empty array: runs once on mount
}