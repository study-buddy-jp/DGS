'use client'
import { useState, useEffect } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'

const SLOTS = [
  { id: '30min', name: '30-min Strategy Call', price: 650, priceUsd: 5,  emoji: '⚡', desc: 'Quick focused session — clarity on one specific goal' },
  { id: '60min', name: '60-min Deep Dive',     price: 1300, priceUsd: 10, emoji: '🎯', desc: 'Full session — business, career or tech strategy' },
  { id: '90min', name: '90-min Full Audit',    price: 2600, priceUsd: 20, emoji: '🏆', desc: 'Complete audit of your skills, brand and income plan' },
]

export default function CoachingPage() {
  const { user, navigate } = useApp()
  const [tab, setTab] = useState('book')
  const [slot, setSlot] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', topic: '', preferred_time: '' })
  const [phone, setPhone] = useState('')
  const [step, setStep] = useState('pick')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [bookings, setBookings] = useState([])
  const [bLoading, setBLoading] = useState(false)

  useEffect(() => {
    if (tab === 'bookings') {
      setBLoading(true)
      post('/coaching/my', {}).then(r => { if (r.bookings) setBookings(r.bookings) }).finally(() => setBLoading(false))
    }
  }, [tab])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function payMpesa() {
    if (!phone) { setError('Enter M-Pesa number'); return }
    setLoading(true); setError('')
    try {
      const r = await post('/coaching/book', { slot_type: slot.id, phone, ...form })
      if (!r.ok || !r.checkout_id) { setError(r.error || 'M-Pesa payment could not be started.'); return }
      setStep('confirm')
      setForm({ name: '', email: '', topic: '', preferred_time: '' })
      setPhone('')
    } catch { setError('Payment failed') }
    finally { setLoading(false) }
  }

  async function payCard() {
    setLoading(true); setError('')
    try {
      const r = await post('/coaching/book/card', { slot_type: slot.id, ...form })
      if (r.ok && r.url) {
        window.open(r.url, '_blank', 'noopener,noreferrer')
        setForm({ name: '', email: '', topic: '', preferred_time: '' })
        setPhone('')
        setSlot(null)
        setStep('pick')
      } else setError(r.error || 'Card payment could not be started.')
    } catch { setError('Payment failed') }
    finally { setLoading(false) }
  }

  if (!user) return (
    <div style={{ minHeight: '100vh', background: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>🎯</div>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>1-on-1 Coaching</h2>
      <p style={{ fontSize: 13, color: '#64748b', textAlign: 'center', marginBottom: 24 }}>Sign in to book a coaching session.</p>
      <button onClick={() => navigate('login')} style={{ background: '#2563eb', color: '#fff', fontWeight: 800, padding: '14px 32px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Sign In →</button>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 90 }}>
      <div style={{ padding: '20px 16px 0', borderBottom: '1px solid #1e293b', position: 'sticky', top: 0, background: '#0f172a', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <button onClick={() => navigate('tools')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20, padding: 0 }}>←</button>
          <h1 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>🎯 1-on-1 Coaching</h1>
        </div>
        <div style={{ display: 'flex' }}>
          {['book', 'bookings'].map(t => (
            <button key={t} onClick={() => { setTab(t); setStep('pick'); if (t === 'book') { setForm({ name: '', email: '', topic: '', preferred_time: '' }); setPhone(''); setSlot(null); setError('') } }} style={{ flex: 1, background: 'none', border: 'none', borderBottom: tab === t ? '2px solid #2563eb' : '2px solid transparent', color: tab === t ? '#2563eb' : '#64748b', fontWeight: 700, fontSize: 13, padding: '10px 0', cursor: 'pointer' }}>{t === 'book' ? 'Book Session' : 'My Bookings'}</button>
          ))}
        </div>
      </div>

      {tab === 'bookings' ? (
        <div style={{ padding: '16px' }}>
          {bLoading ? <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>Loading…</div>
            : bookings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0' }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>📅</div>
                <div style={{ color: '#64748b', fontSize: 14 }}>No bookings yet.</div>
              </div>
            ) : bookings.map(b => (
              <div key={b.id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 16, marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9' }}>{b.slot_name || b.slot}</div>
                  <span style={{ fontSize: 11, background: b.status === 'confirmed' ? '#14532d44' : '#1e3a8a44', color: b.status === 'confirmed' ? '#4ade80' : '#93c5fd', padding: '3px 10px', borderRadius: 999, fontWeight: 700 }}>{b.status}</span>
                </div>
                {b.topic && <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>Topic: {b.topic}</div>}
                {b.confirmed_time && <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>📅 {b.confirmed_time}</div>}
                {b.meeting_link && <a href={b.meeting_link} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: 6, background: '#2563eb', color: '#fff', padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>Join Meeting →</a>}
              </div>
            ))
          }
        </div>
      ) : (
        <div style={{ padding: '20px 16px' }}>
          {step === 'pick' && (
            <>
              <p style={{ color: '#64748b', fontSize: 13, marginBottom: 20 }}>Book a session with an expert. We'll help you grow your skills, income and digital presence.</p>
              {SLOTS.map(s => (
                <div key={s.id} onClick={() => { setSlot(s); setStep('details') }}
                  style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: 20, marginBottom: 12, cursor: 'pointer' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 22, marginBottom: 6 }}>{s.emoji}</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9' }}>{s.name}</div>
                      <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{s.desc}</div>
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: '#2563eb', flexShrink: 0, marginLeft: 12 }}>{'$' + s.priceUsd.toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </>
          )}

          {step === 'details' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{'
              </div>
              {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              {[
                { label: 'Your Name', key: 'name', placeholder: 'Full name' },
                { label: 'Email', key: 'email', placeholder: 'you@email.com' },
                { label: 'Topic / Goal', key: 'topic', placeholder: 'What do you want to achieve?' },
                { label: 'Preferred Time', key: 'preferred_time', placeholder: 'e.g. Weekday evenings, Saturday morning' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
                </div>
              ))}
              <button onClick={() => setStep('pay')} style={{ width: '100%', background: '#2563eb', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Continue to Payment →</button>
              <button onClick={() => setStep('pick')} style={{ width: '100%', background: 'none', color: '#64748b', fontWeight: 600, padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 13, marginTop: 8 }}>← Back</button>
            </>
          )}

          {step === 'pay' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? '</span>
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Almost done!</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN. We'll confirm your session time via email within 24 hours.</p>
              <button onClick={() => { setStep('pick'); setTab('bookings') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Bookings →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
 + s.priceUsd.toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </>
          )}

          {step === 'details' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
              </div>
              {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              {[
                { label: 'Your Name', key: 'name', placeholder: 'Full name' },
                { label: 'Email', key: 'email', placeholder: 'you@email.com' },
                { label: 'Topic / Goal', key: 'topic', placeholder: 'What do you want to achieve?' },
                { label: 'Preferred Time', key: 'preferred_time', placeholder: 'e.g. Weekday evenings, Saturday morning' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
                </div>
              ))}
              <button onClick={() => setStep('pay')} style={{ width: '100%', background: '#2563eb', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Continue to Payment →</button>
              <button onClick={() => setStep('pick')} style={{ width: '100%', background: 'none', color: '#64748b', fontWeight: 600, padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 13, marginTop: 8 }}>← Back</button>
            </>
          )}

          {step === 'pay' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Almost done!</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN. We'll confirm your session time via email within 24 hours.</p>
              <button onClick={() => { setStep('pick'); setTab('bookings') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Bookings →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
 + slot.priceUsd.toFixed(2) : ''}</span>
              </div>
              {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              {[
                { label: 'Your Name', key: 'name', placeholder: 'Full name' },
                { label: 'Email', key: 'email', placeholder: 'you@email.com' },
                { label: 'Topic / Goal', key: 'topic', placeholder: 'What do you want to achieve?' },
                { label: 'Preferred Time', key: 'preferred_time', placeholder: 'e.g. Weekday evenings, Saturday morning' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
                </div>
              ))}
              <button onClick={() => setStep('pay')} style={{ width: '100%', background: '#2563eb', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Continue to Payment →</button>
              <button onClick={() => setStep('pick')} style={{ width: '100%', background: 'none', color: '#64748b', fontWeight: 600, padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 13, marginTop: 8 }}>← Back</button>
            </>
          )}

          {step === 'pay' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Almost done!</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN. We'll confirm your session time via email within 24 hours.</p>
              <button onClick={() => { setStep('pick'); setTab('bookings') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Bookings →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
 + s.priceUsd.toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </>
          )}

          {step === 'details' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
              </div>
              {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              {[
                { label: 'Your Name', key: 'name', placeholder: 'Full name' },
                { label: 'Email', key: 'email', placeholder: 'you@email.com' },
                { label: 'Topic / Goal', key: 'topic', placeholder: 'What do you want to achieve?' },
                { label: 'Preferred Time', key: 'preferred_time', placeholder: 'e.g. Weekday evenings, Saturday morning' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
                </div>
              ))}
              <button onClick={() => setStep('pay')} style={{ width: '100%', background: '#2563eb', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Continue to Payment →</button>
              <button onClick={() => setStep('pick')} style={{ width: '100%', background: 'none', color: '#64748b', fontWeight: 600, padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 13, marginTop: 8 }}>← Back</button>
            </>
          )}

          {step === 'pay' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Almost done!</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN. We'll confirm your session time via email within 24 hours.</p>
              <button onClick={() => { setStep('pick'); setTab('bookings') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Bookings →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
 + slot.priceUsd.toFixed(2) : ''}</span>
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Almost done!</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN. We'll confirm your session time via email within 24 hours.</p>
              <button onClick={() => { setStep('pick'); setTab('bookings') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Bookings →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
 + s.priceUsd.toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </>
          )}

          {step === 'details' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
              </div>
              {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              {[
                { label: 'Your Name', key: 'name', placeholder: 'Full name' },
                { label: 'Email', key: 'email', placeholder: 'you@email.com' },
                { label: 'Topic / Goal', key: 'topic', placeholder: 'What do you want to achieve?' },
                { label: 'Preferred Time', key: 'preferred_time', placeholder: 'e.g. Weekday evenings, Saturday morning' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
                </div>
              ))}
              <button onClick={() => setStep('pay')} style={{ width: '100%', background: '#2563eb', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Continue to Payment →</button>
              <button onClick={() => setStep('pick')} style={{ width: '100%', background: 'none', color: '#64748b', fontWeight: 600, padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 13, marginTop: 8 }}>← Back</button>
            </>
          )}

          {step === 'pay' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Almost done!</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN. We'll confirm your session time via email within 24 hours.</p>
              <button onClick={() => { setStep('pick'); setTab('bookings') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Bookings →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
 + slot.priceUsd.toFixed(2) : ''}</span>
              </div>
              {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              {[
                { label: 'Your Name', key: 'name', placeholder: 'Full name' },
                { label: 'Email', key: 'email', placeholder: 'you@email.com' },
                { label: 'Topic / Goal', key: 'topic', placeholder: 'What do you want to achieve?' },
                { label: 'Preferred Time', key: 'preferred_time', placeholder: 'e.g. Weekday evenings, Saturday morning' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
                </div>
              ))}
              <button onClick={() => setStep('pay')} style={{ width: '100%', background: '#2563eb', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Continue to Payment →</button>
              <button onClick={() => setStep('pick')} style={{ width: '100%', background: 'none', color: '#64748b', fontWeight: 600, padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 13, marginTop: 8 }}>← Back</button>
            </>
          )}

          {step === 'pay' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Almost done!</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN. We'll confirm your session time via email within 24 hours.</p>
              <button onClick={() => { setStep('pick'); setTab('bookings') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Bookings →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
 + s.priceUsd.toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </>
          )}

          {step === 'details' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
              </div>
              {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              {[
                { label: 'Your Name', key: 'name', placeholder: 'Full name' },
                { label: 'Email', key: 'email', placeholder: 'you@email.com' },
                { label: 'Topic / Goal', key: 'topic', placeholder: 'What do you want to achieve?' },
                { label: 'Preferred Time', key: 'preferred_time', placeholder: 'e.g. Weekday evenings, Saturday morning' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
                </div>
              ))}
              <button onClick={() => setStep('pay')} style={{ width: '100%', background: '#2563eb', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Continue to Payment →</button>
              <button onClick={() => setStep('pick')} style={{ width: '100%', background: 'none', color: '#64748b', fontWeight: 600, padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 13, marginTop: 8 }}>← Back</button>
            </>
          )}

          {step === 'pay' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Almost done!</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN. We'll confirm your session time via email within 24 hours.</p>
              <button onClick={() => { setStep('pick'); setTab('bookings') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Bookings →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
 + slot.priceUsd.toFixed(2)}</span>
              </div>
              {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              {[
                { label: 'Your Name', key: 'name', placeholder: 'Full name' },
                { label: 'Email', key: 'email', placeholder: 'you@email.com' },
                { label: 'Topic / Goal', key: 'topic', placeholder: 'What do you want to achieve?' },
                { label: 'Preferred Time', key: 'preferred_time', placeholder: 'e.g. Weekday evenings, Saturday morning' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
                </div>
              ))}
              <button onClick={() => setStep('pay')} style={{ width: '100%', background: '#2563eb', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Continue to Payment →</button>
              <button onClick={() => setStep('pick')} style={{ width: '100%', background: 'none', color: '#64748b', fontWeight: 600, padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 13, marginTop: 8 }}>← Back</button>
            </>
          )}

          {step === 'pay' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? '</span>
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Almost done!</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN. We'll confirm your session time via email within 24 hours.</p>
              <button onClick={() => { setStep('pick'); setTab('bookings') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Bookings →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
 + s.priceUsd.toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </>
          )}

          {step === 'details' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
              </div>
              {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              {[
                { label: 'Your Name', key: 'name', placeholder: 'Full name' },
                { label: 'Email', key: 'email', placeholder: 'you@email.com' },
                { label: 'Topic / Goal', key: 'topic', placeholder: 'What do you want to achieve?' },
                { label: 'Preferred Time', key: 'preferred_time', placeholder: 'e.g. Weekday evenings, Saturday morning' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
                </div>
              ))}
              <button onClick={() => setStep('pay')} style={{ width: '100%', background: '#2563eb', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Continue to Payment →</button>
              <button onClick={() => setStep('pick')} style={{ width: '100%', background: 'none', color: '#64748b', fontWeight: 600, padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 13, marginTop: 8 }}>← Back</button>
            </>
          )}

          {step === 'pay' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Almost done!</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN. We'll confirm your session time via email within 24 hours.</p>
              <button onClick={() => { setStep('pick'); setTab('bookings') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Bookings →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
 + slot.priceUsd.toFixed(2) : ''}</span>
              </div>
              {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              {[
                { label: 'Your Name', key: 'name', placeholder: 'Full name' },
                { label: 'Email', key: 'email', placeholder: 'you@email.com' },
                { label: 'Topic / Goal', key: 'topic', placeholder: 'What do you want to achieve?' },
                { label: 'Preferred Time', key: 'preferred_time', placeholder: 'e.g. Weekday evenings, Saturday morning' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
                </div>
              ))}
              <button onClick={() => setStep('pay')} style={{ width: '100%', background: '#2563eb', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Continue to Payment →</button>
              <button onClick={() => setStep('pick')} style={{ width: '100%', background: 'none', color: '#64748b', fontWeight: 600, padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 13, marginTop: 8 }}>← Back</button>
            </>
          )}

          {step === 'pay' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Almost done!</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN. We'll confirm your session time via email within 24 hours.</p>
              <button onClick={() => { setStep('pick'); setTab('bookings') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Bookings →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
 + s.priceUsd.toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </>
          )}

          {step === 'details' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
              </div>
              {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              {[
                { label: 'Your Name', key: 'name', placeholder: 'Full name' },
                { label: 'Email', key: 'email', placeholder: 'you@email.com' },
                { label: 'Topic / Goal', key: 'topic', placeholder: 'What do you want to achieve?' },
                { label: 'Preferred Time', key: 'preferred_time', placeholder: 'e.g. Weekday evenings, Saturday morning' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
                </div>
              ))}
              <button onClick={() => setStep('pay')} style={{ width: '100%', background: '#2563eb', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Continue to Payment →</button>
              <button onClick={() => setStep('pick')} style={{ width: '100%', background: 'none', color: '#64748b', fontWeight: 600, padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 13, marginTop: 8 }}>← Back</button>
            </>
          )}

          {step === 'pay' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Almost done!</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN. We'll confirm your session time via email within 24 hours.</p>
              <button onClick={() => { setStep('pick'); setTab('bookings') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Bookings →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
 + slot.priceUsd.toFixed(2) : ''}</span>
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Almost done!</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN. We'll confirm your session time via email within 24 hours.</p>
              <button onClick={() => { setStep('pick'); setTab('bookings') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Bookings →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
 + s.priceUsd.toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </>
          )}

          {step === 'details' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
              </div>
              {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              {[
                { label: 'Your Name', key: 'name', placeholder: 'Full name' },
                { label: 'Email', key: 'email', placeholder: 'you@email.com' },
                { label: 'Topic / Goal', key: 'topic', placeholder: 'What do you want to achieve?' },
                { label: 'Preferred Time', key: 'preferred_time', placeholder: 'e.g. Weekday evenings, Saturday morning' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
                </div>
              ))}
              <button onClick={() => setStep('pay')} style={{ width: '100%', background: '#2563eb', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Continue to Payment →</button>
              <button onClick={() => setStep('pick')} style={{ width: '100%', background: 'none', color: '#64748b', fontWeight: 600, padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 13, marginTop: 8 }}>← Back</button>
            </>
          )}

          {step === 'pay' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Almost done!</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN. We'll confirm your session time via email within 24 hours.</p>
              <button onClick={() => { setStep('pick'); setTab('bookings') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Bookings →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
 + slot.priceUsd.toFixed(2) : ''}</span>
              </div>
              {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              {[
                { label: 'Your Name', key: 'name', placeholder: 'Full name' },
                { label: 'Email', key: 'email', placeholder: 'you@email.com' },
                { label: 'Topic / Goal', key: 'topic', placeholder: 'What do you want to achieve?' },
                { label: 'Preferred Time', key: 'preferred_time', placeholder: 'e.g. Weekday evenings, Saturday morning' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
                </div>
              ))}
              <button onClick={() => setStep('pay')} style={{ width: '100%', background: '#2563eb', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Continue to Payment →</button>
              <button onClick={() => setStep('pick')} style={{ width: '100%', background: 'none', color: '#64748b', fontWeight: 600, padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 13, marginTop: 8 }}>← Back</button>
            </>
          )}

          {step === 'pay' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Almost done!</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN. We'll confirm your session time via email within 24 hours.</p>
              <button onClick={() => { setStep('pick'); setTab('bookings') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Bookings →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
 + s.priceUsd.toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </>
          )}

          {step === 'details' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
              </div>
              {error && <div style={{ background: '#450a0a', color: '#fca5a5', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              {[
                { label: 'Your Name', key: 'name', placeholder: 'Full name' },
                { label: 'Email', key: 'email', placeholder: 'you@email.com' },
                { label: 'Topic / Goal', key: 'topic', placeholder: 'What do you want to achieve?' },
                { label: 'Preferred Time', key: 'preferred_time', placeholder: 'e.g. Weekday evenings, Saturday morning' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: '100%', marginTop: 6, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
                </div>
              ))}
              <button onClick={() => setStep('pay')} style={{ width: '100%', background: '#2563eb', color: '#fff', fontWeight: 800, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Continue to Payment →</button>
              <button onClick={() => setStep('pick')} style={{ width: '100%', background: 'none', color: '#64748b', fontWeight: 600, padding: '12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 13, marginTop: 8 }}>← Back</button>
            </>
          )}

          {step === 'pay' && (
            <>
              <div style={{ background: '#1e3a8a22', border: '1px solid #2563eb55', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#93c5fd', fontWeight: 600, fontSize: 14 }}>{slot?.name}</span>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>{slot ? `${slot.priceUsd.toFixed(2)}` : ''}</span>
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Almost done!</h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Enter your M-Pesa PIN. We'll confirm your session time via email within 24 hours.</p>
              <button onClick={() => { setStep('pick'); setTab('bookings') }} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 14 }}>View My Bookings →</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
