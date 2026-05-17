// src/components/layout/GuestRoute.jsx
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

/**
 * Wraps /login and /register.
 * Redirects to home if user is already authenticated.
 */
export default function GuestRoute({ children }) {
  const token = useAuthStore(s => s.accessToken)
  if (token) return <Navigate to="/" replace />
  return children
}