// src/hooks/useAuth.js

import { useState, useEffect } from 'react';

export function useAuth() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // In a real app, you'd decode the JWT or fetch /me
      setUser({ id: 1, name: "User" }); 
    }
  }, []);

  return { user };
}