// src/components/layout/Navbar.jsx
import { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '../../store/authStore'
import api from '../../services/api'
import toast from 'react-hot-toast'

const NAV_LINKS = [
  { to: '/',          label: 'Dashboard' },
  { to: '/news',      label: 'News'      },
  { to: '/whales',    label: 'Whales'    },
  { to: '/analytics', label: 'Analytics' },
  { to: '/forum',     label: 'Community' },
  { to: '/pipeline',  label: 'Pipeline'  },
]

export default function Navbar() {
  const { pathname }    = useLocation()
  const navigate        = useNavigate()
  const token           = useAuthStore(s => s.accessToken)
  const user            = useAuthStore(s => s.user)
  const logout          = useAuthStore(s => s.logout)
  const refreshToken    = useAuthStore(s => s.refreshToken)
  const [open, setOpen] = useState(false)
  const dropRef         = useRef(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = e => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = async () => {
    setOpen(false)
    // Blacklist token on backend (best-effort — don't block UI on failure)
    if (refreshToken) {
      api.post('/auth/logout/', { refresh: refreshToken }).catch(() => {})
    }
    logout()
    toast.success('Signed out')
    navigate('/')
  }

  const initials = user
    ? (user.avatar_initials ?? user.username?.[0]?.toUpperCase() ?? '?')
    : '?'

  const avatarUrl = user?.profile?.avatar_url

  return (
    <nav className="bg-white/80 backdrop-blur border-b border-gray-100
                    px-5 py-3 flex items-center gap-4 sticky top-0 z-40
                    shadow-sm">

      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 mr-3 shrink-0">
        <span className="text-2xl leading-none">⚡</span>
        <span className="font-bold text-indigo-600 text-lg tracking-tight">
          PulseBoard
        </span>
      </Link>

      {/* Nav links — hidden on mobile */}
      <div className="hidden md:flex items-center gap-0.5">
        {NAV_LINKS.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition
              ${pathname === to
                ? 'bg-indigo-50 text-indigo-600'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              }`}
          >
            {label}
          </Link>
        ))}
      </div>

      {/* Right side */}
      <div className="ml-auto flex items-center gap-2">
        {token && user ? (
          <div className="relative" ref={dropRef}>
            {/* Avatar button */}
            <button
              onClick={() => setOpen(o => !o)}
              className="flex items-center gap-2.5 px-2.5 py-1.5
                         rounded-xl hover:bg-gray-50 transition"
            >
              {/* Avatar image or initials */}
              {avatarUrl ? (
                <img src={avatarUrl} alt={user.username}
                  className="w-8 h-8 rounded-full object-cover" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br
                                from-indigo-400 to-purple-500 flex items-center
                                justify-center text-white font-bold text-xs">
                  {initials}
                </div>
              )}
              <div className="hidden sm:block text-left leading-none">
                <p className="text-sm font-semibold text-gray-800">
                  {user.username}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {user.reputation ?? 0} pts
                </p>
              </div>
              <span className="text-gray-300 text-xs ml-0.5">▾</span>
            </button>

            {/* Dropdown */}
            <AnimatePresence>
              {open && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1   }}
                  exit={{    opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  className="absolute right-0 top-full mt-2 w-52
                             bg-white rounded-2xl border border-gray-100
                             shadow-xl shadow-gray-100/80 overflow-hidden"
                >
                  {/* User info */}
                  <div className="px-4 py-3 border-b border-gray-50 bg-gray-50/50">
                    <p className="text-xs text-gray-400">Signed in as</p>
                    <p className="text-sm font-semibold text-gray-800 truncate mt-0.5">
                      {user.email || user.username}
                    </p>
                  </div>

                  {/* Menu items */}
                  <div className="py-1">
                    <Link to="/forum/new"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 w-full px-4 py-2.5
                                 text-sm text-gray-600 hover:bg-gray-50 transition">
                      ✍️ <span>New Post</span>
                    </Link>
                    <div className="h-px bg-gray-50 my-1" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2.5 w-full px-4 py-2.5
                                 text-sm text-red-500 hover:bg-red-50 transition">
                      🚪 <span>Sign out</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        ) : (
          /* Not logged in */
          <>
            <Link to="/login"
              className="text-sm font-medium text-gray-500
                         hover:text-gray-900 transition px-3 py-1.5
                         rounded-lg hover:bg-gray-50">
              Sign in
            </Link>
            <Link to="/register"
              className="bg-indigo-600 text-white text-sm font-semibold
                         px-4 py-2 rounded-xl hover:bg-indigo-700
                         transition shadow-sm active:scale-[0.99]">
              Get started
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}