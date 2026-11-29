'use client'
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getUser, getToken } from './api'
import { refreshMe, logout as apiLogout } from './auth'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState('home')

  useEffect(() => {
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
