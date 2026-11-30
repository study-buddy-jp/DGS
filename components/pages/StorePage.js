'use client'
import { useState, useEffect } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'
import { formatKes } from '../../lib/currency'

export default function StorePage() {
  const { user, navigate } = useApp()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [kind, setKind] = useState('All')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [phones, setPhones] = useState({})
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    post('/store/list', {}).then(r => {
      if (r.ok) setProducts(r.products || [])
      else setError(r.error || 'Could not load the store.')
    }).finally(() => setLoading(false))
  }, [user])

  const kinds = ['All', ...new Set(products.map(p => p.kind).filter(Boolean))]
  const filtered = products.filter(p => (kind === 'All' || p.kind === kind) &&
    (!search || p.title?.toLowerCase().includes(search.toLowerCase())))

  async function download(product) {
    if (!user) { navigate('login'); return }
    setBusy(true); setMessage('')
    const r = await post('/store/get', { id: product.id })
    setBusy(false)
    if (r.ok && r.url) window.open(r.url, '_blank', 'noopener,noreferrer')
    else setMessage(r.error || 'The download could not be opened.')
  }

  async function buyMpesa(product) {
    if (!user) { navigate('login'); return }
    const phone = phones[product.id] || ''
    if (!phone.trim()) { setMessage('Enter the M-Pesa phone number for this product first.'); return }
    setBusy(true); setMessage('')
    const r = await post('/pay', { skill: `PROD:${product.id}`, phone })
    setBusy(false)
    if (r.ok && r.checkout_id) setMessage('Payment request sent to your phone. Complete it there, then refresh the store after payment is confirmed.')
    else if (r.ok && r.already_paid) setMessage('This product is already in your purchases. Refresh the store.')
    else setMessage(r.error || 'Could not start the M-Pesa payment.')
  }

  async function buyCard(product) {
    if (!user) { navigate('login'); return }
    setBusy(true); setMessage('')
    const r = await post('/pay/card', { skill: `PROD:${product.id}`, back: 'app' })
    setBusy(false)
    if (r.ok && r.url) window.open(r.url, '_blank', 'noopener,noreferrer')
    else setMessage(r.error || 'Card payment is not available right now.')
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 100 }}>
      <div style={{ padding: '20px 16px 12px', borderBottom: '1px solid #1e293b', position: 'sticky', top: 0, background: '#0f172a', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <button onClick={() => navigate('learn')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20 }}>←</button>
          <h1 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>🛍️ Digital Store</h1>
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…" style={{ width: '100%', background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '10px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box' }} />
      </div>

      <div style={{ display: 'flex', gap: 8, padding: '12px 16px', overflowX: 'auto' }}>
        {kinds.map(k => <button key={k} onClick={() => setKind(k)} style={{ background: kind === k ? '#2563eb' : '#1e293b', color: kind === k ? '#fff' : '#94a3b8', border: '1px solid #334155', borderRadius: 20, padding: '6px 14px', fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>{k}</button>)}
      </div>

      <div style={{ padding: '0 16px' }}>
        {error && <div style={{ color: '#fca5a5', fontSize: 13, padding: 10 }}>{error}</div>}
        {loading ? <div style={{ textAlign: 'center', padding: 48, color: '#64748b' }}>Loading store…</div> :
          filtered.length === 0 ? <div style={{ textAlign: 'center', padding: 56, color: '#64748b' }}>No products available in this category yet.</div> :
          filtered.map(p => (
            <div key={p.id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 16, marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#f1f5f9' }}>{p.title}</div>
                  <div style={{ fontSize: 11, color: '#93c5fd', marginTop: 4 }}>{p.kind}</div>
                </div>
                {p.owned && <span style={{ color: '#86efac', fontSize: 11, fontWeight: 800 }}>OWNED</span>}
              </div>
              {p.description && <p style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.5 }}>{p.description}</p>}
              <div style={{ fontSize: 16, fontWeight: 900, color: '#4ade80', margin: '10px 0' }}>{formatKes(p.price_kes)}</div>
              {p.owned ? (
                <button disabled={busy} onClick={() => download(p)} style={{ width: '100%', background: '#166534', color: '#fff', border: 0, borderRadius: 10, padding: 11, fontWeight: 700, cursor: 'pointer' }}>Download / Open</button>
              ) : (
                <>
                  <input value={phones[p.id] || ''} onChange={e => setPhones(current => ({ ...current, [p.id]: e.target.value }))} placeholder="M-Pesa number (07…)" style={{ width: '100%', boxSizing: 'border-box', marginBottom: 8, background: '#0f172a', border: '1px solid #334155', borderRadius: 9, padding: 10, color: '#f1f5f9' }} />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button disabled={busy} onClick={() => buyMpesa(p)} style={{ flex: 1, background: '#15803d', color: '#fff', border: 0, borderRadius: 10, padding: 11, fontWeight: 700, cursor: 'pointer' }}>Buy with M-Pesa</button>
                    <button disabled={busy} onClick={() => buyCard(p)} style={{ flex: 1, background: '#1d4ed8', color: '#fff', border: 0, borderRadius: 10, padding: 11, fontWeight: 700, cursor: 'pointer' }}>Card</button>
                  </div>
                </>
              )}
            </div>
          ))
        }
        {message && <div role="status" style={{ marginTop: 12, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: 12, color: '#bfdbfe', fontSize: 13 }}>{message}</div>}
      </div>
    </div>
  )
}
