import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { c } from './content'
import { Home } from './pages/Home'

const Join = lazy(() => import('./pages/Join'))

export default function App() {
  const { pathname, hash } = useLocation()
  useEffect(() => { document.title = pathname === '/join' ? c.meta.join : c.meta.title }, [pathname])
  useEffect(() => { if (!hash) scrollTo(0, 0) }, [pathname, hash])

  return (
    <>
      <Header />
      <main id="content">
        <Suspense fallback={<div className="waiting" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/join" element={<Join />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  )
}
