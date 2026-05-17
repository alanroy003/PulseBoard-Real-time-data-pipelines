// src/pages/Register.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout   from '../components/layout/AuthLayout'
import FormInput    from '../components/ui/FormInput'
import GoogleButton from '../components/ui/GoogleButton'
import SubmitButton from '../components/ui/SubmitButton'
import Divider      from '../components/ui/Divider'
import ErrorAlert   from '../components/ui/ErrorAlert'
import { useAuthStore } from '../store/authStore'
import api   from '../services/api'
import toast from 'react-hot-toast'

// Client-side validation before touching the network
const validate = ({ username, password, password2 }) => {
  const e = {}
  if (!username.trim())    e.username  = 'Username is required.'
  else if (username.length < 3) e.username = 'At least 3 characters.'
  if (!password)           e.password  = 'Password is required.'
  else if (password.length < 6) e.password = 'At least 6 characters.'
  if (password !== password2) e.password2 = 'Passwords do not match.'
  return e
}

export default function Register() {
  const [form, setForm] = useState({
    username: '', email: '', password: '', password2: ''
  })
  const [loading,  setLoading]  = useState(false)
  const [gLoading, setGLoading] = useState(false)
  const [errors,   setErrors]   = useState({})
  const [topError, setTopError] = useState('')

  const login    = useAuthStore(s => s.login)
  const navigate = useNavigate()
  const set      = field => e =>
    setForm(p => ({ ...p, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setTopError('')
    const clientErrors = validate(form)
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors)
      return
    }
    setErrors({})
    setLoading(true)
    try {
      // Register returns tokens + user immediately (auto-login)
      const { data } = await api.post('/auth/register/', form)
      login(data.access, data.refresh, data.user)
      toast.success(`Account created! Welcome, ${data.user.username} 🎉`)
      navigate('/')
    } catch (err) {
      const serverErrors = err.response?.data ?? {}
      // Show field-level errors if server returned them
      if (typeof serverErrors === 'object' && !serverErrors.detail) {
        setErrors(serverErrors)
      } else {
        setTopError(serverErrors.detail ?? 'Registration failed. Try again.')
      }
    } finally {
      setLoading(false)
    }
  }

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
    <AuthLayout title="Create account" subtitle="Join PulseBoard — it's free">
      <GoogleButton onClick={handleGoogle} loading={gLoading}
        label="Sign up with Google" />
      <Divider />
      <ErrorAlert message={topError} />
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormInput label="Username" name="username"
          value={form.username} onChange={set('username')}
          placeholder="min 3 characters"
          error={errors.username} autoFocus required />
        <FormInput label="Email (optional)" name="email" type="email"
          value={form.email} onChange={set('email')}
          placeholder="you@example.com" error={errors.email} />
        <FormInput label="Password" name="password" type="password"
          value={form.password} onChange={set('password')}
          placeholder="min 6 characters"
          error={errors.password} required />
        <FormInput label="Confirm password" name="password2" type="password"
          value={form.password2} onChange={set('password2')}
          placeholder="repeat password"
          error={errors.password2} required />
        <SubmitButton loading={loading} loadingText="Creating account…">
          Create free account
        </SubmitButton>
      </form>
      <p className="text-xs text-gray-400 text-center mt-5">
        Already have an account?{' '}
        <Link to="/login"
          className="text-indigo-600 hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}