// src/hooks/useNews.js
import { useState, useEffect, useCallback } from 'react'
import { getNews } from '../services/newsService'

export function useNews(params = {}) {
  const [data, setData]       = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const key = JSON.stringify(params)

  const fetch = useCallback(() => {
    setLoading(true)
    getNews(params)
      .then(r => setData(r.data.results ?? r.data))
      .catch(setError)
      .finally(() => setLoading(false))
  }, [key])

  useEffect(() => { fetch() }, [fetch])

  return { data, loading, error, refetch: fetch }
}