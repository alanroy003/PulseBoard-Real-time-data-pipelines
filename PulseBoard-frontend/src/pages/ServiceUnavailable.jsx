// src/pages/ServiceUnavailable.jsx
import { motion } from 'framer-motion'

export default function ServiceUnavailable({ onRetry }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-sm"
      >
        <p className="text-6xl mb-4">🔌</p>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Service Unavailable
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          The PulseBoard backend is temporarily unreachable.
          This is usually resolved in a few seconds.
        </p>
        {onRetry && (
          <button onClick={onRetry}
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm
                       font-medium hover:bg-indigo-700 transition">
            Try again
          </button>
        )}
      </motion.div>
    </div>
  )
}