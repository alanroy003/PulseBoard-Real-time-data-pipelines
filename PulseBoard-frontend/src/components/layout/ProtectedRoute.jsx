// src/components/layout/ProtectedRoute.jsx
import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

/**
 * Wraps routes that need authentication.
 * Saves the attempted URL so login can redirect back.
 */
export default function ProtectedRoute({ children }) {
  const token    = useAuthStore(s => s.accessToken)
  const location = useLocation()

  if (!token) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname }}
        replace
      />
    )
  }
  return children
}