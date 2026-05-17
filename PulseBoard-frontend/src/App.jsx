// src/App.jsx
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Toaster } from 'react-hot-toast'

// Layout
import ProtectedRoute from './components/layout/ProtectedRoute'
import GuestRoute     from './components/layout/GuestRoute'
import LoadingScreen  from './components/ui/LoadingScreen'

// Pages
import Dashboard     from './pages/Dashboard'
import CryptoDetail  from './pages/CryptoDetail'
import NewsFeed      from './pages/NewsFeed'
import WhaleTracker  from './pages/WhaleTracker'
import Analytics     from './pages/Analytics'
import Forum         from './pages/Forum'
import PostDetail    from './pages/PostDetail'
import NewPost       from './pages/NewPost'
import Pipeline      from './pages/Pipeline'
import Login         from './pages/Login'
import Register      from './pages/Register'
import GoogleCallback from './pages/GoogleCallback'

// Boot
import { useAppBoot }   from './hooks/useAppBoot'
import { useAuthStore } from './store/authStore'

// Page transition wrapper
function Page({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0  }}
      exit={{    opacity: 0, y: -8  }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

// All routes with AnimatePresence
function AppRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>

        {/* Public */}
        <Route path="/"           element={<Page><Dashboard /></Page>} />
        <Route path="/crypto/:id" element={<Page><CryptoDetail /></Page>} />
        <Route path="/news"       element={<Page><NewsFeed /></Page>} />
        <Route path="/whales"     element={<Page><WhaleTracker /></Page>} />
        <Route path="/analytics"  element={<Page><Analytics /></Page>} />
        <Route path="/forum"      element={<Page><Forum /></Page>} />
        <Route path="/forum/:id"  element={<Page><PostDetail /></Page>} />
        <Route path="/pipeline"   element={<Page><Pipeline /></Page>} />

        {/* OAuth callback — no transition wrapper needed */}
        <Route path="/auth/google/callback" element={<GoogleCallback />} />

        {/* Guest only (redirect to / if logged in) */}
        <Route path="/login" element={
          <GuestRoute><Page><Login /></Page></GuestRoute>} />
        <Route path="/register" element={
          <GuestRoute><Page><Register /></Page></GuestRoute>} />

        {/* Protected */}
        <Route path="/forum/new" element={
          <ProtectedRoute><Page><NewPost /></Page></ProtectedRoute>} />

        {/* 404 fallback */}
        <Route path="*" element={
          <Page>
            <div className="min-h-screen bg-gray-50 flex flex-col
                            items-center justify-center gap-4">
              <p className="text-6xl">🌑</p>
              <h1 className="text-3xl font-bold text-gray-800">404</h1>
              <p className="text-gray-400">Page not found.</p>
              <a href="/"
                className="bg-indigo-600 text-white px-5 py-2
                           rounded-xl text-sm hover:bg-indigo-700 transition">
                Back to Dashboard
              </a>
            </div>
          </Page>} />

      </Routes>
    </AnimatePresence>
  )
}

// Root: handles boot check before rendering anything
function AppRoot() {
  useAppBoot()
  const booting = useAuthStore(s => s.booting)
  if (booting) return <LoadingScreen />
  return <AppRoutes />
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: '12px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
            fontSize:  '14px',
            padding:   '12px 16px',
          },
          success: { iconTheme: { primary: '#6366f1', secondary: '#fff' } },
        }}
      />
      <AppRoot />
    </BrowserRouter>
  )
}