'use client'
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getUser, getToken, post } from './api'
import { refreshMe, logout as apiLogout } from './auth'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState('home')

  useEffect(() => {
    // Capture referral URLs at the app entry point so attribution survives
    // navigation, sign-in, and a later checkout.
    const params = new URLSearchParams(window.location.search)
    const ref = (params.get('ref') || '').trim().toLowerCase()
    const productId = (params.get('pid') || '').trim()
    if (ref && productId) {
      try {
        const referrals = JSON.parse(localStorage.getItem('dgs_referrals') || '{}')
        referrals[productId] = { ref, captured_at: Date.now() }
        localStorage.setItem('dgs_referrals', JSON.stringify(referrals))
      } catch {}
      post('/affiliate/ref/click', { product_id: productId, ref }).catch(() => {})
      params.delete('ref')
      params.delete('pid')
      const query = params.toString()
      window.history.replaceState({}, '', window.location.pathname + (query ? '?' + query : '') + window.location.hash)
      setPage('store')
    }
    const u = getUser()
    const t = getToken()
    if (u && t) {
      setUser(u)
      refreshMe().then(fresh => { if (fresh) setUser(fresh) })
    }
    setLoading(false)
  }, [])

  const login = useCallback((userData) => {
    setUser(userData)
  }, [])

  const logout = useCallback(async () => {
    await apiLogout()
    setUser(null)
    setPage('home')
  }, [])

  const navigate = useCallback((p) => {
    setPage(p)
    window.scrollTo(0, 0)
  }, [])

  return (
    <AppContext.Provider value={{ user, setUser, loading, page, navigate, login, logout }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
