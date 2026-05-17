// src/pages/Login.jsx
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import AuthLayout   from '../components/layout/AuthLayout'
import FormInput    from '../components/ui/FormInput'
import GoogleButton from '../components/ui/GoogleButton'
import SubmitButton from '../components/ui/SubmitButton'
import Divider      from '../components/ui/Divider'
import ErrorAlert   from '../components/ui/ErrorAlert'
import { useAuthStore } from '../store/authStore'
import api  from '../services/api'
import toast from 'react-hot-toast'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)
  const [gLoading, setGLoading] = useState(false)
  const [error,    setError]    = useState('')

  const login    = useAuthStore(s => s.login)
  const navigate = useNavigate()
  const from     = useLocation().state?.from ?? '/'

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!username.trim() || !password.trim()) {
      setError('Both username and password are required.')
      return
    }
    setError('')
    setLoading(true)
    try {
      // Step 1: get tokens from /auth/login/
      const { data } = await api.post('/auth/login/', { username, password })
      const { access, refresh } = data

      // Step 2: fetch full user profile using those tokens
      const meRes = await api.get('/auth/me/', {
        headers: { Authorization: `Bearer ${access}` }
      })

      // Step 3: store everything
      login(access, refresh, meRes.data)
      toast.success(`Welcome back, ${meRes.data.username}! 👋`)
      navigate(from, { replace: true })

    } catch (err) {
      const status = err.response?.status
      if (status === 401) {
        setError('Incorrect username or password.')
      } else if (!err.response) {
        setError('Cannot reach the server. Is it running?')
      } else {
        setError('Login failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  // Redirect to Google consent — frontend redirect URI
  const handleGoogle = () => {
    setGLoading(true)
    const params = new URLSearchParams({
      client_id:     import.meta.env.VITE_GOOGLE_CLIENT_ID,
      redirect_uri:  import.meta.env.VITE_GOOGLE_REDIRECT_URI,
      response_type: 'code',
      scope:         'openid email profile',
      access_type:   'offline',
      prompt:        'select_account',
    })
    window.location.href =
      `https://accounts.google.com/o/oauth2/v2/auth?${params}`
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to continue">
      <GoogleButton onClick={handleGoogle} loading={gLoading} />
      <Divider />
      <ErrorAlert message={error} />
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormInput
          label="Username" name="username"
          value={username} onChange={e => setUsername(e.target.value)}
          placeholder="your username" autoFocus required
        />
        <FormInput
          label="Password" name="password" type="password"
          value={password} onChange={e => setPassword(e.target.value)}
          placeholder="••••••••" required
        />
        <SubmitButton loading={loading} loadingText="Signing in…">
          Sign in
        </SubmitButton>
      </form>
      <p className="text-xs text-gray-400 text-center mt-5">
        No account?{' '}
        <Link to="/register"
          className="text-indigo-600 hover:underline font-medium">
          Create one free
        </Link>
      </p>
    </AuthLayout>
  )
}