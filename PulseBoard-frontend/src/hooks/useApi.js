// src/hooks/useApi.js

import { useState, useEffect } from 'react';

export function useApi(apiCall) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiCall()
      .then(res => setData(res.data))
      .catch(err => console.error("API Error:", err))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading };
}