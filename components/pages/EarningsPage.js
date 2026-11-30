'use client'
import { useState, useEffect } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'
import { formatKes } from '../../lib/currency'

export default function EarningsPage() {
  const { user, navigate } = useApp()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('overview')

  useEffect(() => {
    if (!user) { setLoading(false); return }
    post('/earnings/my', {}).then(r => {
      if (r.ok) setData(r)
      else setError(r.error || 'Could not load earnings.')
    }).finally(() => setLoading(false))
  }, [user])

  if (!user) return (
    <div style={{ minHeight: '100vh', background: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>💵</div>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>My Earnings</h2>
      <p style={{ fontSize: 13, color: '#64748b', textAlign: 'center', marginBottom: 24 }}>Sign in to see your earnings.</p>
      <button onClick={() => navigate('login')} style={{ background: '#2563eb', color: '#fff', fontWeight: 800, padding: '14px 32px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Sign In →</button>
    </div>
  )

  const seller = data?.as_seller || []
  const promoter = data?.as_promoter || []
  const allSales = [...seller.map(s => ({ ...s, role: 'Seller', amount: s.seller_cut || 0 })), ...promoter.map(s => ({ ...s, role: 'Promoter', amount: s.promoter_cut || 0 }))]
  const pending = (data?.pending_seller || 0) + (data?.pending_promoter || 0)
  const paid = (data?.paid_seller || 0) + (data?.paid_promoter || 0)
  const total = pending + paid
  const coins = Number(user.coin_balance || 0)

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 90 }}>
      <div style={{ padding: '20px 16px 0', borderBottom: '1px solid #1e293b', position: 'sticky', top: 0, background: '#0f172a', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <button onClick={() => navigate('earn')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20, padding: 0 }}>←</button>
          <h1 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>💵 My Earnings</h1>
        </div>
        <div style={{ display: 'flex' }}>
          {['overview', 'history'].map(t => <button key={t} onClick={() => setTab(t)} style={{ flex: 1, background: 'none', border: 'none', borderBottom: tab === t ? '2px solid #2563eb' : '2px solid transparent', color: tab === t ? '#2563eb' : '#64748b', fontWeight: 700, fontSize: 13, padding: '10px 0', cursor: 'pointer', textTransform: 'capitalize' }}>{t}</button>)}
        </div>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: '64px 0', color: '#64748b' }}>Loading…</div> : error ? <div style={{ margin: 16, padding: 14, borderRadius: 10, background: '#451a03', color: '#fdba74', fontSize: 13 }}>{error}</div> : tab === 'overview' ? (
        <div style={{ padding: 16 }}>
          <div style={{ background: 'linear-gradient(135deg, #1e3a8a, #2563eb)', borderRadius: 20, padding: 24, marginBottom: 16, textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: '#bfdbfe', fontWeight: 600, marginBottom: 8 }}>TOTAL EARNED</div>
            <div style={{ fontSize: 34, fontWeight: 900, color: '#fff' }}>{formatKes(total)}</div>
            <div style={{ fontSize: 12, color: '#bfdbfe', marginTop: 4 }}>Based on verified and paid sales</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[['Pending payout', pending, '#fbbf24'], ['Already paid', paid, '#4ade80'], ['Sales as seller', seller.length, '#93c5fd'], ['Sales as promoter', promoter.length, '#c4b5fd'], ['Coin balance', coins, '#fbbf24'], ['Coin value', formatKes(coins * 5), '#fbbf24']].map(([label, value, color]) => (
              <div key={label} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 14 }}>
                <div style={{ fontSize: 18, fontWeight: 800, color }}>{typeof value === 'number' ? value.toLocaleString() : value}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ padding: 16 }}>
          {allSales.length === 0 ? <div style={{ textAlign: 'center', padding: 48, color: '#64748b' }}>No sales recorded yet.</div> : allSales.map((sale, i) => (
            <div key={sale.id || i} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 14, marginBottom: 8, display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#f1f5f9' }}>{sale.product_title || sale.sale_type || 'Sale'}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>{sale.role} · {sale.status || 'pending'} · {sale.ts ? new Date(sale.ts * 1000).toLocaleDateString() : ''}</div>
              </div>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#4ade80', whiteSpace: 'nowrap' }}>{formatKes(sale.amount)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
