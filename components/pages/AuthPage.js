'use client'
import { useState } from 'react'
import { useApp } from '../../lib/context'
import { login, signup } from '../../lib/auth'

export default function AuthPage({ mode = 'login' }) {
  const { login: ctxLogin, navigate } = useApp()
  const [isLogin, setIsLogin] = useState(mode === 'login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [nationalId, setNationalId] = useState('')
  const [phone, setPhone] = useState('')
  const [goal, setGoal] = useState('All of the above')
  const [adult, setAdult] = useState(false)
  const [alerts, setAlerts] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!isLogin) {
      if (password.length < 8) {
        setError('Choose a password of at least 8 characters.')
        return
      }
      if (password !== confirmPassword) {
        setError('The two passwords do not match.')
        return
      }
      if (!nationalId.trim() || !phone.trim()) {
        setError('Please complete your National ID and M-Pesa phone number.')
        return
      }
      if (!adult) {
        setError('You must meet the 18+ age requirement to create an account.')
        return
      }
    }
    setLoading(true)
    const res = isLogin
      ? await login(email, password)
      : await signup({
          name, email, password, national_id: nationalId,
          phone, goal, adult, alerts,
        })
    setLoading(false)
    if (res.ok) {
      ctxLogin(res.user)
      navigate('home')
    } else {
      setError(res.error)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#0f172a',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '24px 20px',
    }}>
      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <div style={{
          width: 56, height: 56, borderRadius: 14,
          background: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 28, margin: '0 auto 12px',
        }}>⚡</div>
        <div style={{ fontSize: 20, fontWeight: 900, color: '#f1f5f9' }}>Digital Growth Studio</div>
        <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>Build. Grow. Earn.</div>
      </div>

      {/* Card */}
      <div style={{
        width: '100%', maxWidth: 460,
        background: '#1e293b', borderRadius: 24,
        border: '1px solid #334155', padding: '28px 24px',
      }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>
          {isLogin ? 'Welcome back' : 'Create your account'}
        </h2>
        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
          {isLogin ? 'Sign in to continue' : 'Free forever. No credit card needed.'}
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {!isLogin && (
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 6, display: 'block' }}>
                Full Name
              </label>
              <input
                type="text" value={name} onChange={e => setName(e.target.value)}
                placeholder="Full name as on National ID" required={!isLogin}
                style={{
                  width: '100%', background: '#0f172a', border: '1px solid #334155',
                  borderRadius: 12, padding: '12px 14px', color: '#f1f5f9',
                  fontSize: 14, outline: 'none',
                }}
              />
            </div>
          )}

          {!isLogin && (
            <>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 6, display: 'block' }}>National ID Number</label>
                <input type="text" value={nationalId} onChange={e => setNationalId(e.target.value)} placeholder="Enter National ID number" required={!isLogin}
                  style={{ width: '100%', background: '#0f172a', border: '1px solid #334155', borderRadius: 12, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, outline: 'none' }} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 6, display: 'block' }}>M-Pesa Phone Number</label>
                <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="07XXXXXXXX" required={!isLogin}
                  style={{ width: '100%', background: '#0f172a', border: '1px solid #334155', borderRadius: 12, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, outline: 'none' }} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 6, display: 'block' }}>I want to</label>
                <select value={goal} onChange={e => setGoal(e.target.value)} style={{ width: '100%', background: '#0f172a', border: '1px solid #334155', borderRadius: 12, padding: '12px 14px', color: '#f1f5f9', fontSize: 14 }}>
                  <option>Earn money as a freelancer</option>
                  <option>Learn new digital skills</option>
                  <option>Promote products as an affiliate</option>
                  <option>Post tasks and hire freelancers</option>
                  <option>All of the above</option>
                </select>
              </div>
            </>
          )}
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 6, display: 'block' }}>
              Email Address
            </label>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com" required
              style={{
                width: '100%', background: '#0f172a', border: '1px solid #334155',
                borderRadius: 12, padding: '12px 14px', color: '#f1f5f9',
                fontSize: 14, outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 6, display: 'block' }}>
              Password
            </label>
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="At least 8 characters" required minLength={isLogin ? 1 : 8}
              style={{
                width: '100%', background: '#0f172a', border: '1px solid #334155',
                borderRadius: 12, padding: '12px 14px', color: '#f1f5f9',
                fontSize: 14, outline: 'none',
              }}
            />
          </div>

          {!isLogin && (
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 6, display: 'block' }}>Repeat Password</label>
              <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Enter password again" required
                style={{ width: '100%', background: '#0f172a', border: '1px solid #334155', borderRadius: 12, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, outline: 'none' }} />
            </div>
          )}
          {!isLogin && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 2 }}>
              <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', color: '#cbd5e1', fontSize: 13, lineHeight: 1.5 }}>
                <input type="checkbox" checked={adult} onChange={e => setAdult(e.target.checked)} required style={{ marginTop: 3 }} />
                I confirm that I am 18 years or older.
              </label>
              <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', color: '#cbd5e1', fontSize: 13, lineHeight: 1.5 }}>
                <input type="checkbox" checked={alerts} onChange={e => setAlerts(e.target.checked)} style={{ marginTop: 3 }} />
                Email me new job and learning alerts.
              </label>
            </div>
          )}
          {error && (
            <div style={{
              background: '#450a0a', border: '1px solid #991b1b',
              borderRadius: 10, padding: '10px 14px',
              color: '#fca5a5', fontSize: 13,
            }}>
              {error}
            </div>
          )}

          <button
            type="submit" disabled={loading}
            style={{
              background: loading ? '#1e3a8a' : '#2563eb',
              color: '#fff', fontWeight: 800, fontSize: 15,
              padding: '14px', borderRadius: 12, border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: 4, transition: 'background 0.2s',
            }}
          >
            {loading ? 'Please wait…' : (isLogin ? 'Sign In →' : 'Create Account →')}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <span style={{ fontSize: 13, color: '#64748b' }}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
          </span>
          <button
            onClick={() => { setIsLogin(!isLogin); setError('') }}
            style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
          >
            {isLogin ? 'Sign up free' : 'Sign in'}
          </button>
        </div>
      </div>

      <button
        onClick={() => navigate('home')}
        style={{ background: 'none', border: 'none', color: '#64748b', fontSize: 13, marginTop: 20, cursor: 'pointer' }}
      >
        ← Back to home
      </button>
    </div>
  )
}
