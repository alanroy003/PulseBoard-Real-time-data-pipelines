// src/components/ui/LoadingScreen.jsx
import { motion } from 'framer-motion'

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-white flex flex-col
                    items-center justify-center z-50">
      <motion.div
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
        className="text-5xl mb-5"
      >
        ⚡
      </motion.div>
      <p className="text-lg font-bold text-indigo-600 mb-1">PulseBoard</p>
      <p className="text-sm text-gray-400 mb-6">Loading your dashboard…</p>
      <div className="flex gap-1.5">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            animate={{ opacity: [0.25, 1, 0.25] }}
            transition={{
              repeat: Infinity, duration: 1.2,
              delay: i * 0.18, ease: 'easeInOut'
            }}
            className="w-2 h-2 bg-indigo-400 rounded-full"
          />
        ))}
      </div>
    </div>
  )
}