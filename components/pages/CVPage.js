'use client'
import { useState, useEffect } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'
import { formatKes } from '../../lib/currency'

const PACKAGES = [
  { id: 'basic',    name: 'Basic CV',           price: 500,  desc: '1-page professional CV',                   emoji: '📄' },
  { id: 'standard', name: 'Standard Bundle',    price: 1000, desc: 'CV + Cover Letter',                       emoji: '📋' },
  { id: 'premium',  name: 'Premium Bundle',     price: 1500, desc: 'CV + Cover Letter + LinkedIn Optimisation', emoji: '👑' },
]

export default function CVPage() {
  const { user, navigate } = useApp()
  const [tab, setTab] = useState('order') // order | orders
  const [pkg, setPkg] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', phone: '', current_role: '', industry: '', notes: '' })
  const [phone, setPhone] = useState('')
  const [step, setStep] = useState('pick') // pick | details | pay | confirm | done
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [invoicePhones, setInvoicePhones] = useState({})
  const [invoiceBusy, setInvoiceBusy] = useState('')
  const [invoiceError, setInvoiceError] = useState('')
  const [invoiceNotice, setInvoiceNotice] = useState({})

  useEffect(() => {
    if (tab === 'orders') {
      setOrdersLoading(true)
      post('/cv/orders', {}).then(r => { if (r.orders) setOrders(r.orders) }).finally(() => setOrdersLoading(false))
    }
  }, [tab])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function payInvoiceMpesa(order) {
    const invoicePhone = (invoicePhones[order.id] || '').trim()
    if (!invoicePhone) { setInvoiceError('Enter the M-Pesa number for this invoice.'); return }
    setInvoiceBusy(order.id); setInvoiceError(''); setInvoiceNotice(current => ({ ...current, [order.id]: '' }))
    try {
      const r = await post('/cv/orders/pay', { order_id: order.id, phone: invoicePhone })
      if (!r.ok || !r.checkout_id) { setInvoiceError(r.error || 'Could not start M-Pesa payment.'); return }
      setInvoicePhones(current => ({ ...current, [order.id]: '' }))
      setOrders(current => current.map(item => item.id === order.id ? { ...item, status: 'pending_payment', checkout_id: r.checkout_id } : item))
      setInvoiceNotice(current => ({ ...current, [order.id]: 'M-Pesa prompt sent. Check your phone, enter your M-Pesa PIN, and wait while we confirm the payment. Do not start another payment while this one is processing.' }))
    } catch { setInvoiceError('Payment request failed. Please try again.') }
    finally { setInvoiceBusy('') }
  }

  async function payInvoiceCard(order) {
    setInvoiceBusy(order.id); setInvoiceError(''); setInvoiceNotice(current => ({ ...current, [order.id]: '' }))
    const paymentWindow = window.open('about:blank', '_blank')
    try {
      const r = await post('/cv/orders/pay/card', { order_id: order.id })
      if (r.ok && r.url) {
        if (paymentWindow) paymentWindow.location.href = r.url
        else setInvoiceError('Allow pop-ups for DGS, then press Pay with Visa / Card again.')
        setInvoiceNotice(current => ({ ...current, [order.id]: 'Your secure card checkout is opening in a new tab. Complete the payment there and return here afterwards.' }))
      } else {
        if (paymentWindow) paymentWindow.close()
        setInvoiceError(r.error || 'Could not open card payment.')
      }
    } catch {
      if (paymentWindow) paymentWindow.close()
      setInvoiceError('Card payment request failed. Please try again.')
    }
    finally { setInvoiceBusy('') }
  }

  async function payMpesa() {
    if (!phone) { setError('Enter M-Pesa number'); return }
    setLoading(true); setError('')
    try {
      const r = await post('/cv/request', { package: pkg.id, phone, details: JSON.stringify(form) })
      if (!r.ok || !r.checkout_id) { setError(r.error || 'M-Pesa payment could not be started.'); return }
      setStep('confirm')
      setForm({ name: '', email: '', phone: '', current_role: '', industry: '', notes: '' })
      setPhone('')
    } catch { setError('Payment failed') }
    finally { setLoading(false) }
  }

  async function payCard() {
    if (!pkg) { setError('Choose a CV package first.'); return }
    // Open synchronously inside the click handler so browser popup blockers
    // cannot discard the checkout window after the network request completes.
    const paymentWindow = window.open('about:blank', '_blank')
    setLoading(true); setError('')
    try {
      const r = await post('/cv/request/card', { package: pkg.id, details: JSON.stringify(form) })
      if (r.ok && r.url) {
        if (paymentWindow) {
          paymentWindow.location.href = r.url
          setForm({ name: '', email: '', phone: '', current_role: '', industry: '', notes: '' })
          setPhone('')
          setPkg(null)
          setStep('pick')
        } else {
          window.location.assign(r.url)
          return
        }
      } else {
        if (paymentWindow) paymentWindow.close()
        setError(r.error || 'Card payment could not be started.')
      }
    } catch {
      if (paymentWindow) paymentWindow.close()
      setError('Payment failed')
    } finally { setLoading(false) }
  }

  if (!user) return (
    <div style={{ minHeight: '100vh', background: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>📄</div>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>CV Writing Service</h2>
      <p style={{ fontSize: 13, color: '#64748b', textAlign: 'center', marginBottom: 24 }}>Sign in to order your professional CV.</p>
      <button onClick={() => navigate('login')} style={{ background: '#2563eb', color: '#fff', fontWeight: 800, padding: '14px 32px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Sign In →</button>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 90 }}>
      <div style={{ padding: '20px 16px 0', borderBottom: '1px solid #1e293b', position: 'sticky', top: 0, background: '#0f172a', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <button onClick={() => navigate('tools')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20, padding: 0 }}>←</button>
          <h1 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>📄 CV Writing</h1>
        </div>
        <div style={{ display: 'flex', gap: 0 }}>
          {['order', 'orders'].map(t => (
            <button key={t} onClick={() => { setTab(t); setStep('pick'); if (t === 'order') { setForm({ name: '', email: '', phone: '', current_role: '', industry: '', notes: '' }); setPhone(''); setPkg(null); setError('') } }} style={{ flex: 1, background: 'none', border: 'none', borderBottom: tab === t ? '2px solid #2563eb' : '2px solid transparent', color: tab === t ? '#2563eb' : '#64748b', fontWeight: 700, fontSize: 13, padding: '10px 0', cursor: 'pointer', textTransform: 'capitalize' }}>{t === 'order' ? 'Order CV' : 'My Orders'}</button>
          ))}
        </div>
      </div>

      {tab === 'orders' ? (
        <div style={{ padding: '16px' }}>
          {ordersLoading ? <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>Loading…</div>
            : orders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0' }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>📭</div>
                <div style={{ color: '#64748b', fontSize: 14 }}>No orders yet. Order your first CV!</div>
              </div>
            ) : orders.map(o => (
              <div key={o.id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 16, marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9' }}>{o.package_name || o.package}</div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{new Date(o.created_at).toLocaleDateString()}</div>
                  </div>
                  <StatusBadge status={o.status} />
                </div>
                {['pending_payment', 'pending', 'payment_failed'].includes(o.status) && <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #334155' }}>
                  <div style={{ color: '#fbbf24', fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Invoice awaiting payment</div>
                  <input value={invoicePhones[o.id] || ''} onChange={e => setInvoicePhones(current => ({ ...current, [o.id]: e.target.value }))} placeholder="M-Pesa number (07XXXXXXXX)" style={{ width: '100%', boxSizing: 'border-box', background: '#0f172a', color: '#f1f5f9', border: '1px solid #475569', borderRadius: 8, padding: 10, marginBottom: 8 }} />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button disabled={!!invoiceBusy} onClick={() => payInvoiceMpesa(o)} style={{ flex: 1, background: '#15803d', color: '#fff', border: 0, borderRadius: 8, padding: 10, fontWeight: 700, cursor: 'pointer' }}>{invoiceBusy === o.id ? 'Processing…' : 'Pay with M-Pesa'}</button>
                    <button disabled={!!invoiceBusy} onClick={() => payInvoiceCard(o)} style={{ flex: 1, background: '#1d4ed8', color: '#fff', border: 0, borderRadius: 8, padding: 10, fontWeight: 700, cursor: 'pointer' }}>Pay with Visa / Card</button>
                  </div>
                </div>}
                {invoiceError && <div role="alert" style={{ color: '#fca5a5', fontSize: 12, marginTop: 8 }}>{invoiceError}</div>}
                {invoiceNotice[o.id] && <div role="status" style={{ background: '#052e16', border: '1px solid #166534', color: '#bbf7d0', borderRadius: 8, padding: '10px 12px', fontSize: 12, lineHeight: 1.5, marginTop: 8 }}>{invoiceNotice[o.id]}</div>}
                {o.download_url && (
                  <a href={o.download_url} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: 10, background: '#2563eb', color: '#fff', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>⬇ Download CV</a>
                )}
              </div>
            ))
          }
        </div>
      ) : (
        <div style={{ padding: '20px 16px' }}>
          {step === 'pick' && (
            <>
              <p style={{ color: '#64748b', fontSize: 13, marginBottom: 20 }}>Professional CVs written by experts. Delivered within 48 hours.</p>
              {PACKAGES.map(p => (
                <div key={p.id} onClick={() => { setPkg(p); setStep('details') }}
                  style={{ background: pkg?.id === p.id ? 'linear-gradient(135deg, #1e3a8a22,#1e293b)' : '#1e293b', border: pkg?.id === p.id ? '2px solid #2563eb' : '1px solid #334155', borderRadius: 16, padding: 20, marginBottom: 12, cursor: 'pointer' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 20, marginBottom: 4 }}>{p.emoji}</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9' }}>{p.name}</div>
                      <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{p.desc}</div>
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: '#2563eb' }}>{formatKes(p.price)}</div>
                  </div>
                </div>
              ))}
            </>
          )}

          {step === 'details' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{pkg?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{pkg ? formatKes(pkg.price) : ''}</span>
              </div>
              {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              {[
                { label: 'Full Name', key: 'name', placeholder: 'John Doe' },
                { label: 'Email (to receive CV)', key: 'email', placeholder: 'you@email.com' },
                { label: 'Current / Last Role', key: 'current_role', placeholder: 'Software Developer' },
                { label: 'Industry / Field', key: 'industry', placeholder: 'Tech, Finance, Marketing…' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
                </div>
              ))}
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>Extra notes / job you're targeting</label>
                <textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Any specific role or company you're applying to…" rows={3} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none', resize: 'vertical' }} />
              </div>
              <button onClick={() => setStep('pay')} style={{ width: '100%', background: '#2563eb', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Continue to Payment →</button>
              <button onClick={() => setStep('pick')} style={{ width: '100%', background: 'none', color: '#64748b', fontWeight: 600, padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 13, marginTop: 8 }}>← Back</button>
            </>
          )}

          {step === 'pay' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{pkg?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{pkg ? formatKes(pkg.price) : ''}</span>
              </div>
              {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>M-Pesa Number</label>
                <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="07XXXXXXXX" style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
              </div>
              <button onClick={payMpesa} disabled={loading} style={{ width: '100%', background: '#16a34a', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15, marginBottom: 10 }}>
                {loading ? 'Processing…' : '💚 Pay via M-Pesa'}
              </button>
              <button onClick={payCard} disabled={loading} style={{ width: '100%', background: '#1e293b', color: '#94a3b8', fontWeight: 700, padding: '15px', borderRadius: 14, border: '1px solid #334155', cursor: 'pointer', fontSize: 14 }}>
                💳 Pay via Card
              </button>
            </>
          )}

          {step === 'confirm' && (
            <div style={{ textAlign: 'center', padding: '48px 0' }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>📱</div>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Check your phone</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN on your phone, then wait while we confirm the payment. Please do not start another payment. Your CV will be ready within 48 hours and sent to your email.</p>
              <button onClick={() => { setStep('pick'); setTab('orders') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Orders →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function StatusBadge({ status }) {
  const map = {
    pending: { bg: '#451a0322', color: '#fb923c', label: 'Pending' },
    paid_awaiting_work: { bg: '#1e3a8a22', color: '#93c5fd', label: 'In Progress' },
    delivered: { bg: '#14532d22', color: '#4ade80', label: 'Delivered' },
  }
  const s = map[status] || { bg: '#1e293b', color: '#64748b', label: status }
  return <span style={{ background: s.bg, color: s.color, fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 999 }}>{s.label}</span>
}
