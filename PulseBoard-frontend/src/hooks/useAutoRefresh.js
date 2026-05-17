
// src/hooks/useAutoRefresh.js

import { useEffect } from 'react'

export function useAutoRefresh(fn, ms=60000) {
  useEffect(() => {
    const id = setInterval(fn, ms)
    return () => clearInterval(id)
  }, [fn, ms])
}