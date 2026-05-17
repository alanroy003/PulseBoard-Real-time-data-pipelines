// src/hooks/useCryptoPrices.js
import { useState, useEffect, useCallback } from 'react'
import { getCryptoPrices } from '../services/cryptoService'

export function useCryptoPrices(coin, params = {}) {
  const [data, setData]       = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const key = JSON.stringify(params)

  const fetch = useCallback(() => {
    setLoading(true)
    getCryptoPrices(coin, params)
      .then(r => setData(r.data.results ?? r.data))
      .catch(setError)
      .finally(() => setLoading(false))
  }, [coin, key])

  useEffect(() => { fetch() }, [fetch])

  return { data, loading, error, refetch: fetch }
}