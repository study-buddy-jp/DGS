'use client'
import { useState, useEffect } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'
import { formatKes } from '../../lib/currency'

function getStoreReferral(productId) {
  try {
    const referrals = JSON.parse(localStorage.getItem('dgs_referrals') || '{}')
    const saved = referrals[String(productId)]
    const fresh = saved && Date.now() - Number(saved.captured_at || 0) < 30 * 24 * 60 * 60 * 1000
    return fresh ? saved.ref : ''
  } catch { return '' }
}

export default function StorePage() {
  const { user, navigate } = useApp()
  const [products, setProducts] = useState([])
  const [promoting, setPromoting] = useState('')
  const [shareLinks, setShareLinks] = useState({})
  const [shareStats, setShareStats] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [kind, setKind] = useState('All')
  const [search, setSearch] = useState('')
  const [productModes, setProductModes] = useState({})
  const [phones, setPhones] = useState({})
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    post('/store/list', {}).then(store => {
      if (store.ok) setProducts(store.products || [])
      else setError(store.error || 'Could not load the store.')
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
    const referral = getStoreReferral(product.id)
    const r = await post('/pay', { skill: `PROD:${product.id}`, phone, ...(referral ? { ref: referral } : {}) })
    setBusy(false)
    if (r.ok && r.checkout_id) setMessage(`M-Pesa prompt sent to ${phone}. Check that phone and enter your M-Pesa PIN to approve the payment. Your purchase will unlock after confirmation.`)
    else if (r.ok && r.already_paid) setMessage('This product is already in your purchases. Refresh the store.')
    else setMessage(r.error || 'Could not start the M-Pesa payment.')
  }

  async function promoteProduct(product) {
    if (!user) { navigate('login'); return }
    setPromoting(product.id); setMessage('')
    try {
      // The referral-link record is the canonical promoter registration.
      // Do not call the legacy /affiliate/apply endpoint: it writes to the
      // retired affiliate_applications table and fails on the live schema.
      const response = await post('/affiliate/ref/register', { product_id: product.id })
      const registered = response.data && typeof response.data === 'object'
        ? { ...response.data, ...response }
        : response
      const refUsername = registered.ref_username || registered.ref || registered.username
      if (!registered.ok || !refUsername) {
        setMessage(registered.error || 'The referral service did not return a promotion code. Please try again.')
        return
      }
      const link = `https://dgs1.vercel.app/?ref=${encodeURIComponent(refUsername)}&pid=${encodeURIComponent(product.id)}`
      setShareLinks(current => ({ ...current, [product.id]: link }))
      setShareStats(current => ({ ...current, [product.id]: {
        clicks: Number(registered.clicks || 0),
        sales: Number(registered.sales_count || 0),
        earned: Number(registered.total_earned || 0),
        pending: Number(registered.pending_payout || 0),
      } }))
      setMessage(`Your promotion link for ${product.title} is ready. Copy and share it.`)
    } catch {
      setMessage('Could not contact the referral service. Please try again.')
    } finally {
      setPromoting('')
    }
  }

  async function buyCard(product) {
    if (!user) { navigate('login'); return }
    // Open synchronously from the click event to avoid popup-blocker failures.
    const paymentWindow = window.open('about:blank', '_blank')
    setBusy(true); setMessage('')
    try {
      const referral = getStoreReferral(product.id)
      const r = await post('/pay/card', { skill: `PROD:${product.id}`, back: 'dgs', ...(referral ? { ref: referral } : {}) })
      if (r.ok && r.url) {
        if (paymentWindow) paymentWindow.location.href = r.url
        else {
          window.location.assign(r.url)
          return
        }
      } else {
        if (paymentWindow) paymentWindow.close()
        setMessage(r.error || 'Card payment is not available right now.')
      }
    } catch {
      if (paymentWindow) paymentWindow.close()
      setMessage('Could not contact the payment service. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 100 }}>
      <div style={{ padding: '20px 16px 12px', borderBottom: '1px solid #1e293b', position: 'sticky', top: 0, background: '#0f172a', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <button onClick={() => navigate('learn')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20 }}>←</button>
          <h1 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>🛍️ Digital Store</h1>
        </div>
        <button onClick={() => navigate('post_job')} style={{ width: '100%', textAlign: 'left', background: '#102d27', border: '1px solid #166534', borderRadius: 12, padding: 13, margin: '4px 0 12px', color: '#f1f5f9', cursor: 'pointer' }}>
          <div style={{ fontSize: 13, fontWeight: 800 }}>🏢 For Employers — Post a Job</div>
          <div style={{ color: '#a7f3d0', fontSize: 11, marginTop: 4 }}>Publish your first job listing free and manage applications links.</div>
        </button>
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
              <div style={{ display: 'flex', gap: 8, margin: '12px 0' }}>
                <button onClick={() => setProductModes(current => ({ ...current, [p.id]: 'buy' }))} style={{ flex: 1, background: (productModes[p.id] || 'buy') === 'buy' ? '#2563eb' : '#0f172a', color: '#fff', border: '1px solid #334155', borderRadius: 9, padding: 10, fontWeight: 800, cursor: 'pointer' }}>🛒 Buy</button>
                <button onClick={() => setProductModes(current => ({ ...current, [p.id]: 'promote' }))} style={{ flex: 1, background: productModes[p.id] === 'promote' ? '#15803d' : '#0f172a', color: '#fff', border: '1px solid #334155', borderRadius: 9, padding: 10, fontWeight: 800, cursor: 'pointer' }}>📣 Promote</button>
              </div>
              {(productModes[p.id] || 'buy') === 'buy' ? (
                p.owned ? (
                  <button disabled={busy} onClick={() => download(p)} style={{ width: '100%', background: '#166534', color: '#fff', border: 0, borderRadius: 10, padding: 11, fontWeight: 700, cursor: 'pointer' }}>Download / Open</button>
                ) : (
                  <>
                    <input value={phones[p.id] || ''} onChange={e => setPhones(current => ({ ...current, [p.id]: e.target.value }))} placeholder="M-Pesa number (07…)" style={{ width: '100%', boxSizing: 'border-box', marginBottom: 8, background: '#0f172a', border: '1px solid #334155', borderRadius: 9, padding: 10, color: '#f1f5f9' }} />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button disabled={busy} onClick={() => buyMpesa(p)} style={{ flex: 1, background: '#15803d', color: '#fff', border: 0, borderRadius: 10, padding: 11, fontWeight: 700, cursor: 'pointer' }}>Buy with M-Pesa</button>
                      <button disabled={busy} onClick={() => buyCard(p)} style={{ flex: 1, background: '#1d4ed8', color: '#fff', border: 0, borderRadius: 10, padding: 11, fontWeight: 700, cursor: 'pointer' }}>Visa / Card</button>
                    </div>
                  </>
                )
              ) : (
                <div style={{ background: '#102d27', border: '1px solid #166534', borderRadius: 10, padding: 12 }}>
                  <p style={{ color: '#a7f3d0', fontSize: 12, margin: '0 0 10px' }}>Promote this product and share your personal referral link.</p>
                  <button disabled={promoting === p.id} onClick={() => promoteProduct(p)} style={{ width: '100%', background: '#15803d', color: '#fff', border: 0, borderRadius: 9, padding: 10, fontWeight: 800, cursor: 'pointer' }}>{promoting === p.id ? 'Preparing your link…' : shareLinks[p.id] ? 'Refresh promotion link' : 'Get promotion link'}</button>
                  {shareLinks[p.id] && <div style={{ marginTop: 10 }}>
                    <input readOnly value={shareLinks[p.id]} onFocus={e => e.target.select()} style={{ width: '100%', boxSizing: 'border-box', background: '#0f172a', color: '#bfdbfe', border: '1px solid #334155', borderRadius: 8, padding: 9, fontSize: 11 }} />
                    <button onClick={() => { navigator.clipboard?.writeText(shareLinks[p.id]); setMessage('Promotion link copied.') }} style={{ marginTop: 7, width: '100%', background: '#1d4ed8', color: '#fff', border: 0, borderRadius: 8, padding: 9, fontWeight: 700 }}>Copy promotion link</button>
                    {shareStats[p.id] && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 12 }}>
                      <div style={{ background: '#0f172a', borderRadius: 8, padding: 9 }}>
                        <div style={{ color: '#94a3b8', fontSize: 10 }}>Clicks</div>
                        <div style={{ color: '#f1f5f9', fontSize: 14, fontWeight: 800 }}>{shareStats[p.id].clicks}</div>
                      </div>
                      <div style={{ background: '#0f172a', borderRadius: 8, padding: 9 }}>
                        <div style={{ color: '#94a3b8', fontSize: 10 }}>Sales</div>
                        <div style={{ color: '#f1f5f9', fontSize: 14, fontWeight: 800 }}>{shareStats[p.id].sales}</div>
                      </div>
                      <div style={{ background: '#0f172a', borderRadius: 8, padding: 9 }}>
                        <div style={{ color: '#94a3b8', fontSize: 10 }}>Earned</div>
                        <div style={{ color: '#86efac', fontSize: 13, fontWeight: 800 }}>{formatKes(shareStats[p.id].earned)}</div>
                      </div>
                    </div>}
                  </div>}
                </div>
              )}
            </div>
          ))
        }
        {message && <div role="status" style={{ marginTop: 12, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: 12, color: '#bfdbfe', fontSize: 13 }}>{message}</div>}
      </div>
    </div>
  )
}
