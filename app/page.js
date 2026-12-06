'use client'
import { useEffect, useRef } from 'react'
import { post } from '../lib/api'
import { useApp } from '../lib/context'
import BottomNav from '../components/BottomNav'
import HomePage from '../components/pages/HomePage'
import AuthPage from '../components/pages/AuthPage'
import ToolsPage from '../components/pages/ToolsPage'
import LearnPage from '../components/pages/LearnPage'
import EarnPage from '../components/pages/EarnPage'
import AccountPage from '../components/pages/AccountPage'
import JobsPage from '../components/pages/JobsPage'
import PostJobPage from '../components/pages/PostJobPage'
import CVPage from '../components/pages/CVPage'
import CoachingPage from '../components/pages/CoachingPage'
import StorePage from '../components/pages/StorePage'
import EarningsPage from '../components/pages/EarningsPage'
import AdminPage from '../components/pages/AdminPage'
import ChatbotPage from '../components/pages/ChatbotPage'
import BusinessHubPage from '../components/pages/BusinessHubPage'

function PageLoader() {
  return (
    <div style={{
      minHeight: '100vh', background: '#0f172a',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', gap: 16,
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: 12,
        background: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 24, animation: 'pulse 1.5s ease-in-out infinite',
      }}>⚡</div>
      <div style={{ color: '#64748b', fontSize: 13 }}>Loading…</div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  )
}

export default function App() {
  const { user, page, loading, navigate } = useApp()
  const incomingCallRef = useRef('')
  useEffect(() => {
    if (!user?.email) return
    let active = true
    let checking = false
    const checkIncomingCall = async () => {
      if (checking) return
      checking = true
      try {
        const result = await post('/community/calls/current', {})
        if (!active) return
        const call = result?.call
        if (call?.status === 'ringing' && !call.is_caller) {
          if (incomingCallRef.current !== call.id) {
            incomingCallRef.current = call.id
            const url = new URL(window.location.href)
            url.searchParams.set('dgsCommunity', '1')
            url.searchParams.set('dgsCall', call.id)
            window.history.replaceState({ ...(window.history.state || {}), dgsIncomingCall: call.id }, '', url.pathname + url.search + url.hash)
            navigate('chats')
            window.dispatchEvent(new Event('dgs-open-community'))
          }
        } else {
          incomingCallRef.current = ''
        }
      } catch {
        // A transient polling failure should not interrupt normal navigation.
      } finally {
        checking = false
      }
    }
    checkIncomingCall()
    const timer = window.setInterval(checkIncomingCall, 2200)
    return () => {
      active = false
      window.clearInterval(timer)
      incomingCallRef.current = ''
    }
  }, [user?.email, navigate])

  if (loading) return <PageLoader />

  // Pages that hide the bottom nav
  const hideNav = ['login', 'signup'].includes(page)

  function renderPage() {
    switch (page) {
      case 'home':     return <HomePage />
      case 'login':    return <AuthPage mode="login" />
      case 'signup':   return <AuthPage mode="signup" />
      case 'tools':    return <ToolsPage />
      case 'business_hub': return <BusinessHubPage />
      case 'learn':
      case 'chats':    return <LearnPage />
      case 'earn':     return <EarnPage />
      case 'account':  return <AccountPage />

      case 'cv':          return <CVPage />
      case 'coaching':    return <CoachingPage />
      case 'post_job':    return <PostJobPage />
      case 'store':       return <StorePage />
      case 'market':      return <StorePage />
      case 'jobs':        return <JobsPage />
      case 'earnings':    return <EarningsPage />
      case 'my_learning': return <LearnPage />
      case 'admin':      return <AdminPage />
      case 'chatbot':   return <ChatbotPage mode="my-bots" />
      case 'my_bots': return <ChatbotPage mode="my-bots" />
      case 'chatbot_builder': return <ChatbotPage mode="builder" />

      // Still coming
      case 'community':
      case 'affiliate':
      case 'tasks':
      case 'verify':
        return <ComingSoonPage name={page} />

      default:
        return <HomePage />
    }
  }

  return (
    <>
      {renderPage()}
      {!hideNav && <BottomNav />}
    </>
  )
}

function ComingSoonPage({ name }) {
  const { navigate } = useApp()
  const labels = {
    chatbot: '🤖 AI Chatbot Builder',
    cv: '📄 CV Writing Service',
    coaching: '🎯 1-on-1 Coaching',
    post_job: '📢 Post a Job',
    store: '🛍️ Digital Store',
    community: '👥 Community',
    jobs: '💼 Freelance Jobs',
    affiliate: '📣 Marketplace',
    market: '📣 Marketplace',
    tasks: '💼 Tasks',
    earnings: '💵 Earnings',
    my_learning: '📚 My Learning',
    verify: '🪪 Identity Verify',
    admin: '⚙️ Admin Panel',
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 80 }}>
      <div style={{ padding: '24px 20px 16px', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={() => navigate('home')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20 }}>←</button>
        <h1 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9' }}>{labels[name] || name}</h1>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 24px', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🔧</div>
        <h2 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Coming soon</h2>
        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
          This page is being migrated to the new app. It's available on the current platform in the meantime.
        </p>
        <a
          href="https://skillsacademy.onrender.com"
          target="_blank"
          rel="noreferrer"
          style={{
            background: '#2563eb', color: '#fff', fontWeight: 700,
            padding: '12px 24px', borderRadius: 12, textDecoration: 'none',
            fontSize: 14,
          }}
        >
          Open on current platform →
        </a>
      </div>
    </div>
  )
}
