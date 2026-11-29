'use client'
import { useState, useEffect } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'

const CATEGORIES = ['All', 'Templates', 'eBooks', 'Courses', 'Tools', 'Graphics']

export default function StorePage() {
  const { user, navigate } = useApp()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [cat, setCat] = useState('All')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    post('/store/products', {}).then(r => {
      if (r.products) setProducts(r.products)
    }).finally(() => setLoading(false))
  }, [])

  const filtered = products.filter(p => {
    const matchCat = cat === 'All' || p.category === cat
    const matchSearch = !search || p.title?.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  if (selected) return <ProductDetail product={selected} onBack={() => setSelected(null)} user={user} navigate={navigate} />

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 90 }}>
      <div style={{ padding: '20px 16px 12px', background: '#0f172a', borderBottom: '1px solid #1e293b', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <button onClick={() => navigate('tools')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20, padding: 0 }}>←</button>
          <h1 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>🛍️ Digital Store</h1>
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…" style={{ width: '100%', background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '10px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
      </div>

      <div style={{ display: 'flex', gap: 8, padding: '12px 16px', overflowX: 'auto', scrollbarWidth: 'none' }}>
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCat(c)} style={{ background: cat === c ? '#2563eb' : '#1e293b', color: cat === c ? '#fff' : '#94a3b8', border: cat === c ? 'none' : '1px solid #334155', borderRadius: 20, padding: '6px 14px', fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}>{c}</button>
        ))}
      </div>

      <div style={{ padding: '0 16px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#64748b' }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 0' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🛍️</div>
            <div style={{ color: '#64748b', fontSize: 14 }}>No products yet. Check back soon!</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {filtered.map(p => (
              <div key={p.id} onClick={() => setSelected(p)} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, overflow: 'hidden', cursor: 'pointer' }}>
                <div style={{ background: 'linear-gradient(135deg, #1e3a8a, #7c3aed)', height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>
                  {p.emoji || '📦'}
                </div>
                <div style={{ padding: '12px' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#f1f5f9', marginBottom: 4, lineHeight: 1.3 }}>{p.title}</div>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 8 }}>{p.category}</div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#2563eb' }}>{p.price_display || `KES ${p.price}`}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function ProductDetail({ product, onBack, user, navigate }) {
  const [loading, setLoading] = useState(false)
  const [phone, setPhone] = useState('')
  const [step, setStep] = useState('view')
  const [error, setError] = useState('')

  async function buyMpesa() {
    if (!phone) { setError('Enter M-Pesa number'); return }
    if (!user) { navigate('login'); return }
    setLoading(true); setError('')
    try {
      const r = await post('/store/buy', { product_id: product.id, phone })
      if (r.error) { setError(r.error); return }
      setStep('confirm')
    } catch { setError('Payment failed') }
    finally { setLoading(false) }
  }

  async function buyCard() {
    if (!user) { navigate('login'); return }
    setLoading(true); setError('')
    try {
      const r = await post('/store/buy/card', { product_id: product.id })
      if (r.payment_url) window.open(r.payment_url, '_blank')
      else setError(r.error || 'Failed')
    } catch { setError('Payment failed') }
    finally { setLoading(false) }
  }

  if (step === 'confirm') return (
    <div style={{ minHeight: '100vh', background: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Purchase confirmed!</h2>
      <p style={{ fontSize: 13, color: '#64748b', textAlign: 'center', marginBottom: 24 }}>Enter your M-Pesa PIN. Download link will be sent to your email.</p>
      <button onClick={onBack} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>Back to Store</button>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 120 }}>
      <div style={{ padding: '20px 16px 12px', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', gap: 10 }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20, padding: 0 }}>←</button>
        <h1 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>Product Details</h1>
      </div>
      <div style={{ background: 'linear-gradient(135deg, #1e3a8a, #7c3aed)', height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64 }}>
        {product.emoji || '📦'}
      </div>
      <div style={{ padding: '20px 16px' }}>
        <div style={{ fontSize: 10, color: '#64748b', fontWeight: 700, marginBottom: 6, letterSpacing: '0.08em' }}>{product.category?.toUpperCase()}</div>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', margin: '0 0 8px' }}>{product.title}</h2>
        <p style={{ fontSize: 14, color: '#94a3b8', lineHeight: 1.6, marginBottom: 20 }}>{product.description}</p>
        {product.features && (
          <div style={{ marginBottom: 20 }}>
            {product.features.split('\n').filter(Boolean).map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
                <span style={{ color: '#22c55e', fontWeight: 700, flexShrink: 0 }}>✓</span>
                <span style={{ fontSize: 13, color: '#94a3b8' }}>{f}</span>
              </div>
            ))}
          </div>
        )}
        {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>M-Pesa Number</label>
          <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="07XXXXXXXX" style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
        </div>
      </div>
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, padding: '16px', background: '#0f172a', borderTop: '1px solid #1e293b' }}>
        <div style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 10 }}>{product.price_display || `KES ${product.price}`}</div>
        <button onClick={buyMpesa} disabled={loading} style={{ width: '100%', background: '#16a34a', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15, marginBottom: 8 }}>
          {loading ? 'Processing…' : '💚 Buy via M-Pesa'}
        </button>
        <button onClick={buyCard} disabled={loading} style={{ width: '100%', background: '#1e293b', color: '#94a3b8', fontWeight: 700, padding: '13px', borderRadius: 14, border: '1px solid #334155', cursor: 'pointer', fontSize: 14 }}>
          💳 Buy via Card
        </button>
      </div>
    </div>
  )
}
