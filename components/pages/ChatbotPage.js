'use client'
import { useEffect, useState } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'

const EMPTY = {
  business_name: '', description: '', products: '', hours: '',
  contact: '', language: 'English', payment_url: '', plan: 'starter',
}
const PLANS = [
  { id: 'starter', name: 'Starter', price: 'KSh 500 / month', detail: 'For getting started' },
  { id: 'growth', name: 'Growth', price: 'KSh 1,500 / month', detail: 'For growing businesses' },
  { id: 'pro', name: 'Pro', price: 'KSh 3,000 / month', detail: 'For busy businesses' },
]
const fieldStyle = {
  width: '100%', background: '#0f172a', border: '1px solid #334155',
  borderRadius: 11, padding: '12px 13px', color: '#f1f5f9',
  fontSize: 14, outline: 'none', boxSizing: 'border-box',
}
const labelStyle = {
  display: 'block', color: '#cbd5e1', fontSize: 12,
  fontWeight: 700, marginBottom: 7,
}
const cardStyle = {
  background: '#1e293b', border: '1px solid #334155',
  borderRadius: 16, padding: 16, marginBottom: 14,
}

export default function ChatbotPage() {
  const { user, navigate } = useApp()
  const [form, setForm] = useState(EMPTY)
  const [chatUrl, setChatUrl] = useState('')
  const [stats, setStats] = useState({ total: 0, today: 0 })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [paymentPhone, setPaymentPhone] = useState('')
  const [paying, setPaying] = useState(false)
  const [paymentMessage, setPaymentMessage] = useState('')

  useEffect(() => {
    let alive = true
    async function load() {
      if (!user) { setLoading(false); return }
      const [mine, count] = await Promise.all([
        post('/chatbot/mine', {}),
        post('/chatbot/stats', {}),
      ])
      if (!alive) return
      if (mine.ok && mine.exists && mine.chatbot) {
        const saved = mine.chatbot
        setForm({
          business_name: saved.business_name || '',
          description: saved.description || '',
          products: saved.products || '',
          hours: saved.hours || '',
          contact: saved.contact || '',
          language: saved.language || 'English',
          payment_url: saved.payment_url || '',
          plan: saved.plan || 'starter',
        })
        setChatUrl(saved.chat_url || '')
      } else if (!mine.ok) {
        setError(mine.error || 'Could not load your chatbot profile.')
      }
      if (count.ok) setStats({ total: count.total || 0, today: count.today || 0 })
      setLoading(false)
    }
    load()
    return () => { alive = false }
  }, [user])

  function update(key, value) {
    setForm(current => ({ ...current, [key]: value }))
  }

  async function save(e) {
    e.preventDefault()
    setError('')
    setNotice('')
    setCopied(false)
    setSaving(true)
    const result = await post('/chatbot/register', form)
    setSaving(false)
    if (!result.ok) {
      setError(result.error || 'Could not save your business details. Please try again.')
      return
    }
    setChatUrl(result.chat_url || '')
    setNotice('Your business chat page is ready. Copy the link and share it with customers.')
  }

  async function subscribe(method) {
    if (!user) { navigate('login'); return }
    if (method === 'mpesa' && !paymentPhone.trim()) {
      setPaymentMessage('Enter the M-Pesa phone number for the subscription.')
      return
    }
    setPaying(true); setPaymentMessage('')
    const result = method === 'mpesa'
      ? await post('/chatbot/subscribe', { plan: form.plan, phone: paymentPhone })
      : await post('/chatbot/subscribe/card', { plan: form.plan })
    setPaying(false)
    if (result.ok && method === 'card' && result.url) {
      window.location.assign(result.url)
    } else if (result.ok && result.checkout_id) {
      setPaymentMessage(`M-Pesa prompt sent to ${paymentPhone}. Approve it on your phone; your ${form.plan} subscription activates after payment confirmation.`)
    } else {
      setPaymentMessage(result.error || 'Could not start the subscription payment.')
    }
  }

  async function copyLink() {
    if (!chatUrl) return
    try {
      await navigator.clipboard.writeText(chatUrl)
      setCopied(true)
      setNotice('Link copied. You can paste it into WhatsApp, Facebook, Instagram, or your website.')
    } catch {
      setError('Copy was blocked by your browser. Select the link and copy it manually.')
    }
  }

  if (loading) {
    return <main style={{ minHeight: '100vh', background: '#0f172a', color: '#cbd5e1', display: 'grid', placeItems: 'center' }}>Loading your chatbot…</main>
  }

  if (!user) {
    return (
      <main style={{ minHeight: '100vh', background: '#0f172a', color: '#f1f5f9', padding: 24, paddingBottom: 100 }}>
        <h1 style={{ fontSize: 22, fontWeight: 900 }}>🤖 AI Chatbot Builder</h1>
        <p style={{ color: '#94a3b8', margin: '12px 0 20px' }}>Sign in to set up and manage your business chat page.</p>
        <button onClick={() => navigate('login')} style={{ background: '#2563eb', color: '#fff', border: 0, borderRadius: 12, padding: '13px 20px', fontWeight: 800 }}>Sign in</button>
      </main>
    )
  }

  return (
    <main style={{ minHeight: '100vh', background: '#0f172a', color: '#f1f5f9', paddingBottom: 100 }}>
      <header style={{ padding: '23px 20px 17px', borderBottom: '1px solid #1e293b' }}>
        <button onClick={() => navigate('tools')} style={{ background: 'none', border: 0, color: '#93c5fd', padding: 0, marginBottom: 12, cursor: 'pointer' }}>← Tools & Services</button>
        <h1 style={{ fontSize: 22, fontWeight: 900 }}>🤖 AI Chatbot Builder</h1>
        <p style={{ color: '#94a3b8', fontSize: 13, marginTop: 5 }}>Create a branded website-style chat page that answers your customers 24/7.</p>
      </header>

      <div style={{ padding: 16, maxWidth: 720, margin: '0 auto' }}>
        <section style={cardStyle}>
          <h2 style={{ fontSize: 15, fontWeight: 800, marginBottom: 12 }}>Your chatbot activity</h2>
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ flex: 1, background: '#0f172a', borderRadius: 12, padding: 13 }}>
              <div style={{ color: '#94a3b8', fontSize: 11 }}>Total customer messages</div>
              <div style={{ fontSize: 24, fontWeight: 900, marginTop: 4 }}>{stats.total}</div>
            </div>
            <div style={{ flex: 1, background: '#0f172a', borderRadius: 12, padding: 13 }}>
              <div style={{ color: '#94a3b8', fontSize: 11 }}>Today</div>
              <div style={{ fontSize: 24, fontWeight: 900, marginTop: 4 }}>{stats.today}</div>
            </div>
          </div>
        </section>

        <form onSubmit={save}>
          <section style={cardStyle}>
            <h2 style={{ fontSize: 16, fontWeight: 850, marginBottom: 5 }}>1. Business profile</h2>
            <p style={{ color: '#94a3b8', fontSize: 12, marginBottom: 16 }}>This name appears at the top of your customers’ chat page.</p>
            <div style={{ marginBottom: 13 }}>
              <label style={labelStyle}>Business name *</label>
              <input style={fieldStyle} value={form.business_name} onChange={e => update('business_name', e.target.value)} placeholder="e.g. ABC Electronics" maxLength={80} required />
            </div>
            <div style={{ marginBottom: 13 }}>
              <label style={labelStyle}>What does your business do?</label>
              <textarea style={{ ...fieldStyle, minHeight: 82, resize: 'vertical' }} value={form.description} onChange={e => update('description', e.target.value)} placeholder="Describe your business and the customers you serve." maxLength={500} />
            </div>
            <div style={{ marginBottom: 13 }}>
              <label style={labelStyle}>Products or services, with prices *</label>
              <textarea style={{ ...fieldStyle, minHeight: 120, resize: 'vertical' }} value={form.products} onChange={e => update('products', e.target.value)} placeholder={'Example:\nSmartphone X - KSh 15,000\nPhone repairs - from KSh 500'} maxLength={1000} required />
            </div>
            <div style={{ marginBottom: 13 }}>
              <label style={labelStyle}>Working hours</label>
              <input style={fieldStyle} value={form.hours} onChange={e => update('hours', e.target.value)} placeholder="Monday–Saturday, 8am–6pm" maxLength={200} />
            </div>
            <div style={{ marginBottom: 13 }}>
              <label style={labelStyle}>WhatsApp contact number</label>
              <input style={fieldStyle} value={form.contact} onChange={e => update('contact', e.target.value)} placeholder="+254 7XX XXX XXX" maxLength={200} />
            </div>
            <div style={{ marginBottom: 13 }}>
              <label style={labelStyle}>Language the assistant should use</label>
              <input style={fieldStyle} value={form.language} onChange={e => update('language', e.target.value)} placeholder="English, Kiswahili, etc." maxLength={40} />
            </div>
            <div>
              <label style={labelStyle}>Payment or ordering link (optional)</label>
              <input style={fieldStyle} type="url" value={form.payment_url} onChange={e => update('payment_url', e.target.value)} placeholder="https://your-payment-or-order-page.com" maxLength={200} />
            </div>
          </section>

          <section style={cardStyle}>
            <h2 style={{ fontSize: 16, fontWeight: 850, marginBottom: 5 }}>2. Select your intended plan</h2>
            <p style={{ color: '#94a3b8', fontSize: 12, marginBottom: 13 }}>Choose the plan you intend to subscribe to. Subscription activation is confirmed separately after payment.</p>
            <div style={{ display: 'grid', gap: 9 }}>
              {PLANS.map(plan => (
                <label key={plan.id} style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#0f172a', border: form.plan === plan.id ? '1px solid #3b82f6' : '1px solid #334155', borderRadius: 12, padding: 12, cursor: 'pointer' }}>
                  <input type="radio" name="plan" value={plan.id} checked={form.plan === plan.id} onChange={() => update('plan', plan.id)} />
                  <span style={{ flex: 1 }}>
                    <strong style={{ display: 'block', fontSize: 13 }}>{plan.name} — {plan.price}</strong>
                    <span style={{ color: '#94a3b8', fontSize: 11 }}>{plan.detail}</span>
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section style={cardStyle}>
            <h2 style={{ fontSize: 16, fontWeight: 850, marginBottom: 5 }}>3. Pay for your subscription</h2>
            <p style={{ color: '#94a3b8', fontSize: 12, marginBottom: 12 }}>The selected plan is charged monthly in Kenyan shillings.</p>
            <label style={labelStyle}>M-Pesa phone number</label>
            <input style={fieldStyle} value={paymentPhone} onChange={e => setPaymentPhone(e.target.value)} placeholder="07XX XXX XXX or +254…" />
            <div style={{ display: 'flex', gap: 9, marginTop: 12 }}>
              <button type="button" disabled={paying} onClick={() => subscribe('mpesa')} style={{ flex: 1, background: '#15803d', color: '#fff', border: 0, borderRadius: 10, padding: 12, fontWeight: 800 }}>Pay with M-Pesa</button>
              <button type="button" disabled={paying} onClick={() => subscribe('card')} style={{ flex: 1, background: '#1d4ed8', color: '#fff', border: 0, borderRadius: 10, padding: 12, fontWeight: 800 }}>Visa / Card</button>
            </div>
            {paymentMessage && <div role="status" style={{ color: '#bfdbfe', fontSize: 12, marginTop: 10 }}>{paymentMessage}</div>}
          </section>

          {error && <div role="alert" style={{ background: '#450a0a', border: '1px solid #991b1b', color: '#fecaca', borderRadius: 11, padding: 12, marginBottom: 12, fontSize: 13 }}>{error}</div>}
          {notice && <div role="status" style={{ background: '#052e2b', border: '1px solid #0f766e', color: '#99f6e4', borderRadius: 11, padding: 12, marginBottom: 12, fontSize: 13 }}>{notice}</div>}

          <button type="submit" disabled={saving} style={{ width: '100%', background: saving ? '#1e40af' : '#2563eb', color: '#fff', border: 0, borderRadius: 13, padding: 15, fontSize: 15, fontWeight: 850, cursor: saving ? 'wait' : 'pointer' }}>
            {saving ? 'Saving your business…' : chatUrl ? 'Save changes' : 'Create my business chat page'}
          </button>
        </form>

        {chatUrl && (
          <section style={{ ...cardStyle, marginTop: 14, borderColor: '#2563eb' }}>
            <div style={{ fontSize: 11, color: '#60a5fa', fontWeight: 800, letterSpacing: .5 }}>YOUR SHAREABLE CHAT LINK</div>
            <h2 style={{ fontSize: 17, fontWeight: 850, margin: '7px 0' }}>{form.business_name || 'Your business'}</h2>
            <p style={{ color: '#94a3b8', fontSize: 12, marginBottom: 12 }}>Anyone with this link can open your branded chat page and message your business assistant. Choosing a plan here does not activate a paid subscription.</p>
            <input readOnly value={chatUrl} onFocus={e => e.target.select()} style={{ ...fieldStyle, fontSize: 12, marginBottom: 10 }} aria-label="Shareable business chat link" />
            <div style={{ display: 'flex', gap: 9 }}>
              <button type="button" onClick={copyLink} style={{ flex: 1, background: '#2563eb', color: '#fff', border: 0, borderRadius: 10, padding: 12, fontWeight: 800, cursor: 'pointer' }}>{copied ? '✓ Copied' : 'Copy link'}</button>
              <a href={chatUrl} target="_blank" rel="noreferrer" style={{ flex: 1, textAlign: 'center', textDecoration: 'none', background: '#334155', color: '#f1f5f9', borderRadius: 10, padding: 12, fontWeight: 800 }}>Preview page ↗</a>
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
