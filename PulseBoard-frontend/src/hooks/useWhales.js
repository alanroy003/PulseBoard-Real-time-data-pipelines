// src/hooks/useWhales.js
import { useState, useEffect, useCallback } from 'react'
import { getWhales } from '../services/whaleService'

export function useWhales(params = {}) {
  const [data, setData]       = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const key = JSON.stringify(params)

  const fetch = useCallback(() => {
    setLoading(true)
    getWhales(params)
      .then(r => setData(r.data.results ?? r.data))
      .catch(setError)
      .finally(() => setLoading(false))
  }, [key])

  useEffect(() => { fetch() }, [fetch])

  return { data, loading, error, refetch: fetch }
}