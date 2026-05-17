// src/store/authStore.js
import { create } from 'zustand'

// Safe localStorage read — never throws
const read = (key, fallback = null) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export const useAuthStore = create((set, get) => ({
  // ── State ──────────────────────────────────────────────────
  accessToken:  localStorage.getItem('pb_access')  ?? null,
  refreshToken: localStorage.getItem('pb_refresh') ?? null,
  user:         read('pb_user'),
  booting:      true,    // true while app checks stored token on first load

  // ── Actions ────────────────────────────────────────────────

  /**
   * Called after login, register, or Google OAuth.
   * Stores all three pieces in both Zustand state and localStorage.
   */
  login: (accessToken, refreshToken, user) => {
    localStorage.setItem('pb_access',  accessToken)
    localStorage.setItem('pb_refresh', refreshToken)
    localStorage.setItem('pb_user',    JSON.stringify(user))
    set({ accessToken, refreshToken, user, booting: false })
  },

  /**
   * Called by Axios interceptor when a silent token refresh succeeds.
   * Only updates the access token (and optionally new refresh token).
   */
  setTokens: (accessToken, refreshToken = null) => {
    localStorage.setItem('pb_access', accessToken)
    if (refreshToken) {
      localStorage.setItem('pb_refresh', refreshToken)
      set({ accessToken, refreshToken })
    } else {
      set({ accessToken })
    }
  },

  /**
   * Updates the user object in both state and storage.
   * Called after /me response comes back.
   */
  setUser: (user) => {
    localStorage.setItem('pb_user', JSON.stringify(user))
    set({ user })
  },

  /**
   * Full logout: clears all storage + state.
   * The refresh token is blacklisted on the backend separately.
   */
  logout: () => {
    ['pb_access', 'pb_refresh', 'pb_user'].forEach(k =>
      localStorage.removeItem(k)
    )
    set({ accessToken: null, refreshToken: null, user: null })
  },

  setBooting: (booting) => set({ booting }),

  // ── Computed helpers ───────────────────────────────────────
  isAuthenticated: () => !!get().accessToken,
}))