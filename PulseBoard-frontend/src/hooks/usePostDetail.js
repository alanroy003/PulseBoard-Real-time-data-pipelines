// src/hooks/usePostDetail.js

import { useState, useEffect } from 'react';
import axios from 'axios';

export function usePostDetail(postId) {
  const [post, setPost] = useState(null);
  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/forum/posts/${postId}/`);
      setPost(res.data);
      setReplies(res.data.replies || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [postId]);

  return { post, replies, loading, refresh: fetchData };
}