'use client'
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getUser, getToken, post } from './api'
import { refreshMe, logout as apiLogout } from './auth'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState('home')

  const validPages = ['home', 'login', 'signup', 'tools', 'learn', 'chats', 'earn', 'account', 'cv', 'coaching', 'post_job', 'store', 'market', 'jobs', 'earnings', 'my_learning', 'admin', 'chatbot', 'my_bots', 'chatbot_builder', 'community', 'affiliate', 'tasks', 'verify', 'business_hub']
  const pageFromLocation = () => {
    const requested = new URLSearchParams(window.location.search).get('page')
    return validPages.includes(requested) ? requested : 'home'
  }

  useEffect(() => {
    const restorePage = () => setPage(pageFromLocation())
    window.addEventListener('popstate', restorePage)
    return () => window.removeEventListener('popstate', restorePage)
  }, [])

  useEffect(() => {
    // Capture referral URLs at the app entry point so attribution survives
    // navigation, sign-in, and a later checkout.
    const params = new URLSearchParams(window.location.search)
    const initialPage = pageFromLocation()
    setPage(initialPage)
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
      params.set('page', 'store')
      const referralQuery = params.toString()
      window.history.replaceState({ ...(window.history.state || {}), dgsPage: 'store' }, '', window.location.pathname + (referralQuery ? '?' + referralQuery : '') + window.location.hash)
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
    const url = new URL(window.location.href)
    url.searchParams.delete('page')
    window.history.replaceState({ dgsPage: 'home' }, '', url.pathname + url.search + url.hash)
  }, [])

  const navigate = useCallback((p) => {
    if (!validPages.includes(p)) return
    const url = new URL(window.location.href)
    if (p === 'home') url.searchParams.delete('page')
    else url.searchParams.set('page', p)
    const nextUrl = url.pathname + url.search + url.hash
    const currentUrl = window.location.pathname + window.location.search + window.location.hash
    if (nextUrl !== currentUrl) {
      window.history.pushState({ ...(window.history.state || {}), dgsPage: p }, '', nextUrl)
    }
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
