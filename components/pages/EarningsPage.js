'use client'
import { useState, useEffect } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'

export default function EarningsPage() {
  const { user, navigate } = useApp()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('overview')

  useEffect(() => {
    if (!user) return
    post('/earnings/summary', {}).then(r => { if (r) setData(r) }).finally(() => setLoading(false))
  }, [user])

  if (!user) return (
    <div style={{ minHeight: '100vh', background: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>💵</div>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>My Earnings</h2>
      <p style={{ fontSize: 13, color: '#64748b', textAlign: 'center', marginBottom: 24 }}>Sign in to see your earnings.</p>
      <button onClick={() => navigate('login')} style={{ background: '#2563eb', color: '#fff', fontWeight: 800, padding: '14px 32px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Sign In →</button>
    </div>
  )

  const stats = data || {}

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 90 }}>
      <div style={{ padding: '20px 16px 0', borderBottom: '1px solid #1e293b', position: 'sticky', top: 0, background: '#0f172a', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <button onClick={() => navigate('earn')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20, padding: 0 }}>←</button>
          <h1 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>💵 My Earnings</h1>
        </div>
        <div style={{ display: 'flex' }}>
          {['overview', 'history'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ flex: 1, background: 'none', border: 'none', borderBottom: tab === t ? '2px solid #2563eb' : '2px solid transparent', color: tab === t ? '#2563eb' : '#64748b', fontWeight: 700, fontSize: 13, padding: '10px 0', cursor: 'pointer', textTransform: 'capitalize' }}>{t}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '64px 0', color: '#64748b' }}>Loading…</div>
      ) : tab === 'overview' ? (
        <div style={{ padding: '20px 16px' }}>
          {/* Total earnings card */}
          <div style={{ background: 'linear-gradient(135deg, #1e3a8a, #2563eb)', borderRadius: 20, padding: 24, marginBottom: 16, textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: '#93c5fd', fontWeight: 600, marginBottom: 8, letterSpacing: '0.08em' }}>TOTAL EARNED</div>
            <div style={{ fontSize: 36, fontWeight: 900, color: '#fff' }}>
              KES {(stats.total_earned || 0).toLocaleString()}
            </div>
            <div style={{ fontSize: 13, color: '#93c5fd', marginTop: 4 }}>Lifetime earnings on DGS</div>
          </div>

          {/* Stats grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
            {[
              { label: 'Referrals', value: stats.referral_count || 0, suffix: ' people', color: '#a78bfa' },
              { label: 'Referral Earnings', value: `KES ${(stats.referral_earnings || 0).toLocaleString()}`, color: '#a78bfa' },
              { label: 'Coins Balance', value: user.coin_balance || 0, suffix: ' coins', color: '#fbbf24' },
              { label: 'Coins Value', value: `KES ${((user.coin_balance || 0) * 0.5).toFixed(0)}`, color: '#fbbf24' },
            ].map(s => (
              <div key={s.label} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 16 }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}{s.suffix || ''}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 4, fontWeight: 600 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Referral link */}
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: 16, marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>📣 Your Referral Link</div>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 10 }}>Earn KES 100 for every person who signs up and pays.</div>
            <div style={{ background: '#0f172a', borderRadius: 8, padding: '10px 12px', fontSize: 12, color: '#93c5fd', wordBreak: 'break-all', marginBottom: 10 }}>
              {`https://dgsapp.vercel.app?ref=${user.referral_code || user.email?.split('@')[0]}`}
            </div>
            <button
              onClick={() => {
                const link = `https://dgsapp.vercel.app?ref=${user.referral_code || user.email?.split('@')[0]}`
                navigator.clipboard?.writeText(link).catch(() => {})
              }}
              style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '10px 18px', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 13 }}
            >Copy Link</button>
          </div>

          {/* Withdraw */}
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>💸 Withdraw Earnings</div>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 10 }}>Minimum withdrawal: KES 500 via M-Pesa.</div>
            <button
              onClick={() => navigate('account')}
              style={{ background: '#16a34a', color: '#fff', fontWeight: 700, padding: '10px 18px', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 13 }}
            >Request Withdrawal →</button>
          </div>
        </div>
      ) : (
        <div style={{ padding: '16px' }}>
          {(!stats.transactions || stats.transactions.length === 0) ? (
            <div style={{ textAlign: 'center', padding: '48px 0' }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>📊</div>
              <div style={{ color: '#64748b', fontSize: 14 }}>No transactions yet.</div>
            </div>
          ) : stats.transactions.map((t, i) => (
            <div key={i} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: '14px 16px', marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#f1f5f9' }}>{t.description || t.type}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{t.created_at ? new Date(t.created_at).toLocaleDateString() : ''}</div>
              </div>
              <div style={{ fontSize: 15, fontWeight: 800, color: t.amount > 0 ? '#22c55e' : '#f87171' }}>
                {t.amount > 0 ? '+' : ''}KES {Math.abs(t.amount).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
