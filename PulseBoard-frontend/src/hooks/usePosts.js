// PulseBoard-frontend/src/hooks/usePosts.js
import { useState, useEffect } from 'react';
import axios from 'axios';

export function usePosts({ tag, sort }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    axios.get(`${import.meta.env.VITE_API_URL}/forum/posts/`, { params: { tag, sort } })
      .then(res => setData(res.data))
      .finally(() => setLoading(false));
  }, [tag, sort]);

  return { data, loading };
}