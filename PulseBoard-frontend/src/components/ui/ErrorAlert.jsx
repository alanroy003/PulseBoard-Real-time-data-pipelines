// src/components/ui/ErrorAlert.jsx
import { motion, AnimatePresence } from 'framer-motion'

export default function ErrorAlert({ message }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0,  scale: 1 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="bg-red-50 border border-red-100 text-red-600
                     text-sm rounded-xl px-4 py-3 mb-4"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  )
}