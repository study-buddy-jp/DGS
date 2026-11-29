'use client'
import { useState } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'

const CATEGORIES = ['Web Dev', 'Mobile', 'Design', 'Writing', 'Marketing', 'Data', 'Other']
const TYPES = ['Fixed', 'Hourly', 'Monthly']

export default function PostJobPage() {
  const { user, navigate } = useApp()
  const [form, setForm] = useState({ title: '', company: '', location: 'Remote', category: 'Web Dev', type: 'Fixed', budget: '', description: '', skills: '', contact_email: user?.email || '', sponsor: false })
  const [step, setStep] = useState('form') // form | sponsor | confirm | done
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [phone, setPhone] = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function submit() {
    if (!form.title || !form.description || !form.contact_email) { setError('Fill in title, description and contact email'); return }
    setLoading(true); setError('')
    try {
      const r = await post('/jobs/post', form)
      if (r.error) { setError(r.error); return }
      if (form.sponsor) { setStep('sponsor') } else { setStep('done') }
    } catch { setError('Failed to post job') }
    finally { setLoading(false) }
  }

  async function sponsorMpesa() {
    if (!phone) { setError('Enter your M-Pesa number'); return }
    setLoading(true); setError('')
    try {
      const r = await post('/jobs/sponsor', { package: 'featured', phone, job_title: form.title, description: form.description, contact_email: form.contact_email })
      if (r.error) { setError(r.error); return }
      setStep('confirm')
    } catch { setError('Payment failed') }
    finally { setLoading(false) }
  }

  async function sponsorCard() {
    setLoading(true); setError('')
    try {
      const r = await post('/jobs/sponsor/card', { package: 'featured', job_title: form.title, description: form.description, contact_email: form.contact_email })
      if (r.payment_url) window.open(r.payment_url, '_blank')
      else setError(r.error || 'Failed to init payment')
    } catch { setError('Payment failed') }
    finally { setLoading(false) }
  }

  if (step === 'done') return (
    <div style={{ minHeight: '100vh', background: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
      <h2 style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Job Posted!</h2>
      <p style={{ fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 24 }}>Your job is now live. Freelancers can apply directly to your email.</p>
      <button onClick={() => navigate('jobs')} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 32px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>View Jobs Board →</button>
    </div>
  )

  if (step === 'confirm') return (
    <div style={{ minHeight: '100vh', background: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>📱</div>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Check your phone</h2>
      <p style={{ fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 24 }}>Enter your M-Pesa PIN to complete the KES 500 sponsorship. Your job will be featured for 7 days.</p>
      <button onClick={() => setStep('done')} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 32px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Done</button>
    </div>
  )

  if (step === 'sponsor') return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 90 }}>
      <div style={{ padding: '20px 16px 12px', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', gap: 10 }}>
        <button onClick={() => setStep('done')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20 }}>←</button>
        <h1 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>⭐ Feature Your Job</h1>
      </div>
      <div style={{ padding: '24px 16px' }}>
        <div style={{ background: 'linear-gradient(135deg, #1e3a8a22, #1e293b)', border: '1px solid #2563eb55', borderRadius: 16, padding: 20, marginBottom: 20 }}>
          <div style={{ fontSize: 24, marginBottom: 8 }}>⭐ Featured (7 days)</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>KES 500</div>
          <ul style={{ color: '#94a3b8', fontSize: 13, lineHeight: 2, paddingLeft: 16, margin: 0 }}>
            <li>Pinned at top of jobs board</li>
            <li>⭐ Featured badge</li>
            <li>Visible for 7 days</li>
            <li>More applications from serious freelancers</li>
          </ul>
        </div>
        {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>M-Pesa Number</label>
          <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="07XXXXXXXX" style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
        </div>
        <button onClick={sponsorMpesa} disabled={loading} style={{ width: '100%', background: '#16a34a', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15, marginBottom: 10 }}>
          {loading ? 'Processing…' : '💚 Pay KES 500 via M-Pesa'}
        </button>
        <button onClick={sponsorCard} disabled={loading} style={{ width: '100%', background: '#1e293b', color: '#94a3b8', fontWeight: 700, padding: '15px', borderRadius: 14, border: '1px solid #334155', cursor: 'pointer', fontSize: 14, marginBottom: 10 }}>
          💳 Pay via Card (Paystack)
        </button>
        <button onClick={() => setStep('done')} style={{ width: '100%', background: 'none', color: '#64748b', fontWeight: 600, padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 13 }}>
          Skip for now — post without feature
        </button>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 90 }}>
      <div style={{ padding: '20px 16px 12px', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', gap: 10, position: 'sticky', top: 0, background: '#0f172a', zIndex: 10 }}>
        <button onClick={() => navigate('earn')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20 }}>←</button>
        <h1 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>📢 Post a Job</h1>
      </div>
      <div style={{ padding: '20px 16px' }}>
        {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}

        {[
          { label: 'Job Title *', key: 'title', placeholder: 'e.g. React Developer Needed' },
          { label: 'Company / Client Name', key: 'company', placeholder: 'Your name or company' },
          { label: 'Budget / Rate', key: 'budget', placeholder: 'e.g. KES 10,000 or $200' },
          { label: 'Contact Email *', key: 'contact_email', placeholder: 'Applications go here' },
        ].map(f => (
          <div key={f.key} style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</label>
            <input
              value={form[f.key]}
              onChange={e => set(f.key, e.target.value)}
              placeholder={f.placeholder}
              style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }}
            />
          </div>
        ))}

        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>Location</label>
          <input value={form.location} onChange={e => set('location', e.target.value)} placeholder="Remote / Nairobi / etc." style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
          <div>
            <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>Category</label>
            <select value={form.category} onChange={e => set('category', e.target.value)} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 10px', color: '#f1f5f9', fontSize: 13, outline: 'none' }}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>Type</label>
            <select value={form.type} onChange={e => set('type', e.target.value)} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 10px', color: '#f1f5f9', fontSize: 13, outline: 'none' }}>
              {TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>Description *</label>
          <textarea
            value={form.description}
            onChange={e => set('description', e.target.value)}
            placeholder="Describe the job, requirements, deliverables…"
            rows={4}
            style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none', resize: 'vertical' }}
          />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>Required Skills (comma separated)</label>
          <input value={form.skills} onChange={e => set('skills', e.target.value)} placeholder="React, Node.js, Figma…" style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
        </div>

        {/* Sponsor upsell */}
        <div
          onClick={() => set('sponsor', !form.sponsor)}
          style={{ background: form.sponsor ? 'linear-gradient(135deg, #1e3a8a22, #1e293b)' : '#1e293b', border: form.sponsor ? '1px solid #2563eb' : '1px solid #334155', borderRadius: 14, padding: 16, marginBottom: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}
        >
          <div style={{ width: 20, height: 20, borderRadius: 6, background: form.sponsor ? '#2563eb' : 'transparent', border: form.sponsor ? 'none' : '2px solid #475569', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            {form.sponsor && <span style={{ color: '#fff', fontSize: 12, fontWeight: 900 }}>✓</span>}
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9' }}>⭐ Feature this job — KES 500</div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>Pin to top of board for 7 days. Get more serious applicants.</div>
          </div>
        </div>

        <button onClick={submit} disabled={loading} style={{ width: '100%', background: '#2563eb', color: '#fff', fontWeight: 800, padding: '16px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 16 }}>
          {loading ? 'Posting…' : form.sponsor ? 'Post & Feature Job →' : 'Post Job Free →'}
        </button>
      </div>
    </div>
  )
}
