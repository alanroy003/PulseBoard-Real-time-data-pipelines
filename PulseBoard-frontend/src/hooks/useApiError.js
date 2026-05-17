// src/hooks/useApiError.js
import { useState, useCallback } from 'react'

export function useApiError() {
  const [error, setError] = useState(null)

  const handleError = useCallback((err) => {
    if (!err.response) {
      setError({ type: 'network', message: 'Cannot reach the server. Check your connection.' })
      return
    }
    const s = err.response.status
    if (s === 503 || s === 502) {
      setError({ type: 'service', message: 'Service temporarily unavailable.' })
    } else if (s === 404) {
      setError({ type: 'notfound', message: 'Resource not found.' })
    } else if (s >= 500) {
      setError({ type: 'server', message: 'Server error. Try again in a moment.' })
    } else {
      setError({ type: 'unknown', message: err.message })
    }
  }, [])

  return { error, handleError, clearError: () => setError(null) }
}