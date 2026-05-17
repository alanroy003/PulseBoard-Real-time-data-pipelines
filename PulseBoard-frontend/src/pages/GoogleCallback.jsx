// src/pages/GoogleCallback.jsx
import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import api from '../services/api'
import LoadingScreen from '../components/ui/LoadingScreen'
import toast from 'react-hot-toast'

export default function GoogleCallback() {
  const navigate = useNavigate()
  const login    = useAuthStore(s => s.login)
  const called   = useRef(false)  // prevents double execution in React StrictMode

  useEffect(() => {
    if (called.current) return
    called.current = true

    // Extract ?code=... from URL
    const code = new URLSearchParams(window.location.search).get('code')

    if (!code) {
      toast.error('Google sign-in failed — no code received.')
      navigate('/login', { replace: true })
      return
    }

    // Send code to backend — never exposes backend port to user
    api.post('/auth/google/', { code })
      .then(({ data }) => {
        login(data.access, data.refresh, data.user)
        const msg = data.created
          ? `Welcome to PulseBoard, ${data.user.username}! 🎉`
          : `Welcome back, ${data.user.username}! 👋`
        toast.success(msg)
        navigate('/', { replace: true })
      })
      .catch(err => {
        const msg = err.response?.data?.error ?? 'Google sign-in failed.'
        toast.error(msg)
        navigate('/login', { replace: true })
      })
  }, [])

  return <LoadingScreen />
}