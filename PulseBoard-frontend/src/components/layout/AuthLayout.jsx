// src/components/layout/AuthLayout.jsx
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white
                    to-indigo-50 flex flex-col items-center
                    justify-center px-4 py-12">

      {/* Branding */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mb-8 text-center"
      >
        <Link to="/" className="inline-flex items-center gap-2">
          <span className="text-4xl">⚡</span>
          <span className="text-3xl font-bold text-indigo-600 tracking-tight">
            PulseBoard
          </span>
        </Link>
        <p className="text-sm text-gray-400 mt-1">
          Real-time crypto intelligence
        </p>
      </motion.div>

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.08 }}
        className="bg-white rounded-3xl p-8 border border-gray-100
                   shadow-xl shadow-indigo-50/60 w-full max-w-sm"
      >
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {subtitle && (
            <p className="text-sm text-gray-400 mt-1">{subtitle}</p>
          )}
        </div>
        {children}
      </motion.div>
    </div>
  )
}