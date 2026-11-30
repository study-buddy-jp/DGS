'use client'
import { useState } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'

export default function AccountPage() {
  const { user, logout, navigate } = useApp()
  const [coinAmount, setCoinAmount] = useState(10)
  const [coinPhone, setCoinPhone] = useState('')
  const [coinBusy, setCoinBusy] = useState(false)
  const [coinMessage, setCoinMessage] = useState('')

  async function buyCoins(method) {
    setCoinBusy(true); setCoinMessage('')
    const payload = method === 'mpesa'
      ? await post('/coins/buy', { coins: coinAmount, phone: coinPhone })
      : await post('/coins/buy/card', { coins: coinAmount })
    setCoinBusy(false)
    if (payload.ok && method === 'card' && payload.url) {
      window.location.assign(payload.url)
    } else if (payload.ok && payload.checkout_id) {
      setCoinMessage(`M-Pesa prompt sent. Approve the payment on ${coinPhone}; ${payload.coins_to_receive || coinAmount} coins will be credited after confirmation.`)
    } else {
      setCoinMessage(payload.error || 'Could not start this payment. Please try again.')
    }
  }

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', background: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>👤</div>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Sign in to your account</h2>
        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24, textAlign: 'center' }}>
          Track your learning, earnings and tools in one place.
        </p>
        <button onClick={() => navigate('login')} style={{ background: '#2563eb', color: '#fff', fontWeight: 800, padding: '14px 32px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15, marginBottom: 12, width: '100%', maxWidth: 300 }}>
          Sign In →
        </button>
        <button onClick={() => navigate('signup')} style={{ background: '#1e293b', color: '#94a3b8', fontWeight: 700, padding: '14px 32px', borderRadius: 14, border: '1px solid #334155', cursor: 'pointer', fontSize: 15, width: '100%', maxWidth: 300 }}>
          Create Free Account
        </button>
      </div>
    )
  }

  const initial = (user.name || user.email || 'U')[0].toUpperCase()

  const MENU = [
    { icon: '📚', label: 'My Learning',    page: 'my_learning' },
    { icon: '💵', label: 'My Earnings',    page: 'earnings'    },
    { icon: '🤖', label: 'My Chatbot',     page: 'chatbot'     },
    { icon: '📄', label: 'CV Orders',      page: 'cv'          },
    { icon: '🎯', label: 'Coaching Bookings', page: 'coaching' },
    { icon: '🪪', label: 'Identity Verify', page: 'verify'     },
    ...(user.is_admin ? [{ icon: '⚙️', label: 'Admin Panel', page: 'admin' }] : []),
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 80 }}>
      {/* Profile header */}
      <div style={{
        background: 'linear-gradient(135deg, #1e293b, #0f172a)',
        padding: '32px 20px 24px',
        borderBottom: '1px solid #1e293b',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 26, fontWeight: 900, color: '#fff',
            flexShrink: 0,
          }}>
            {initial}
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9' }}>{user.name || 'User'}</div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{user.email}</div>
            {user.is_admin && (
              <span style={{ background: '#1e3a8a', color: '#93c5fd', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 999, marginTop: 4, display: 'inline-block' }}>
                Admin
              </span>
            )}
          </div>
        </div>

        {/* Quick stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 20 }}>
          {[
            { label: 'Skills', value: (user.skills || []).length },
            { label: 'Products', value: (user.products || []).length },
            { label: 'Coins', value: user.coin_balance || 0 },
          ].map(s => (
            <div key={s.label} style={{ background: '#1e293b', borderRadius: 10, padding: '10px', textAlign: 'center', border: '1px solid #334155' }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#2563eb' }}>{s.value}</div>
              <div style={{ fontSize: 10, color: '#64748b', fontWeight: 600 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: '0 16px 12px' }}>
        <section style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 16 }}>
          <h2 style={{ color: '#f1f5f9', fontSize: 15, fontWeight: 800, margin: '0 0 6px' }}>Top up coins</h2>
          <p style={{ color: '#94a3b8', fontSize: 12, margin: '0 0 12px' }}>1 coin = KES 5. Choose M-Pesa or card to add coins to your account.</p>
          <label style={{ display: 'block', color: '#cbd5e1', fontSize: 12, marginBottom: 6 }}>Number of coins</label>
          <input type="number" min="1" max="10000" value={coinAmount} onChange={e => setCoinAmount(Math.max(1, Math.min(10000, Number(e.target.value) || 1)))} style={{ width: '100%', boxSizing: 'border-box', background: '#0f172a', color: '#f1f5f9', border: '1px solid #334155', borderRadius: 9, padding: 11, marginBottom: 10 }} />
          <input value={coinPhone} onChange={e => setCoinPhone(e.target.value)} placeholder="M-Pesa phone number" style={{ width: '100%', boxSizing: 'border-box', background: '#0f172a', color: '#f1f5f9', border: '1px solid #334155', borderRadius: 9, padding: 11, marginBottom: 10 }} />
          <div style={{ display: 'flex', gap: 8 }}>
            <button disabled={coinBusy} onClick={() => buyCoins('mpesa')} style={{ flex: 1, background: '#15803d', color: '#fff', border: 0, borderRadius: 9, padding: 11, fontWeight: 800 }}>M-Pesa · KES {coinAmount * 5}</button>
            <button disabled={coinBusy} onClick={() => buyCoins('card')} style={{ flex: 1, background: '#1d4ed8', color: '#fff', border: 0, borderRadius: 9, padding: 11, fontWeight: 800 }}>Visa / Card</button>
          </div>
          {coinMessage && <div role="status" style={{ color: '#bfdbfe', fontSize: 12, marginTop: 10 }}>{coinMessage}</div>}
        </section>
      </div>

      {/* Menu items */}
      <div style={{ padding: '16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {MENU.map(item => (
            <button
              key={item.page}
              onClick={() => navigate(item.page)}
              style={{
                width: '100%', background: '#1e293b', border: '1px solid #334155',
                borderRadius: 14, padding: '16px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 20 }}>{item.icon}</span>
                <span style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9' }}>{item.label}</span>
              </div>
              <span style={{ color: '#334155', fontSize: 18 }}>›</span>
            </button>
          ))}

          {/* Sign out */}
          <button
            onClick={async () => { await logout(); navigate('home') }}
            style={{
              width: '100%', background: '#1e293b', border: '1px solid #450a0a',
              borderRadius: 14, padding: '16px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 12,
              textAlign: 'left', marginTop: 8,
            }}
          >
            <span style={{ fontSize: 20 }}>🚪</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#f87171' }}>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  )
}
