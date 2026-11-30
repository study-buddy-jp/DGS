'use client'
import { useState } from 'react'
import { useApp } from '../../lib/context'
import { login, signup } from '../../lib/auth'

const inputStyle = {
  width: '100%', boxSizing: 'border-box', background: '#0f172a',
  border: '1px solid #334155', borderRadius: 12, padding: '12px 14px',
  color: '#f1f5f9', fontSize: 14, outline: 'none',
}
const labelStyle = {
  fontSize: 12, fontWeight: 600, color: '#94a3b8',
  marginBottom: 6, display: 'block',
}

export default function AuthPage({ mode = 'login' }) {
  const { login: ctxLogin, navigate } = useApp()
  const [isLogin, setIsLogin] = useState(mode === 'login')
  const [name, setName] = useState('')
  const [nationalId, setNationalId] = useState('')
  const [phone, setPhone] = useState('')
  const [goal, setGoal] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [adult, setAdult] = useState(false)
  const [alerts, setAlerts] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!isLogin) {
      if (password.length < 8) {
        setError('Your password must be at least 8 characters long.')
        return
      }
      if (password !== confirmPassword) {
        setError('The passwords do not match.')
        return
      }
      if (!adult) {
        setError('Registration is available only to people who are 18 or older. Do not confirm this if it is not true.')
        return
      }
    }

    setLoading(true)
    try {
      const res = isLogin
        ? await login(email.trim(), password)
        : await signup({
            name: name.trim(),
            email: email.trim(),
            password,
            adult,
            national_id: nationalId.trim(),
            phone: phone.trim(),
            goal: goal.trim(),
            alerts,
          })
      if (res.ok) {
        ctxLogin(res.user)
        navigate('home')
      } else {
        setError(res.error || (isLogin ? 'Login failed' : 'Sign up failed'))
      }
    } catch {
      setError('We could not reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function switchMode() {
    setIsLogin(!isLogin)
    setError('')
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#0f172a',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '24px 20px',
    }}>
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

      <div style={{
        width: '100%', maxWidth: 440, boxSizing: 'border-box',
        background: '#1e293b', borderRadius: 24,
        border: '1px solid #334155', padding: '28px 24px',
      }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>
          {isLogin ? 'Welcome back' : 'Create your account'}
        </h2>
        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
          {isLogin ? 'Sign in to continue' : 'Complete the details below to register.'}
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {!isLogin && (
            <>
              <div>
                <label style={labelStyle}>Full Name</label>
                <input type="text" autoComplete="name" value={name}
                  onChange={e => setName(e.target.value)} placeholder="Your full name"
                  required minLength={2} maxLength={60} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>National ID</label>
                <input type="text" autoComplete="off" value={nationalId}
                  onChange={e => setNationalId(e.target.value)} placeholder="National ID number"
                  required style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>M-Pesa Phone Number</label>
                <input type="tel" autoComplete="tel" value={phone}
                  onChange={e => setPhone(e.target.value)} placeholder="07XXXXXXXX or 2547XXXXXXXX"
                  required style={inputStyle} />
              </div>
            </>
          )}

          <div>
            <label style={labelStyle}>Email Address</label>
            <input type="email" autoComplete="email" value={email}
              onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
              required style={inputStyle} />
          </div>

          {!isLogin && (
            <div>
              <label style={labelStyle}>What is your main goal in joining?</label>
              <textarea value={goal} onChange={e => setGoal(e.target.value)}
                placeholder="Tell us what you would like to learn or achieve"
                required rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
          )}

          <div>
            <label style={labelStyle}>Password</label>
            <input type="password" autoComplete={isLogin ? 'current-password' : 'new-password'}
              value={password} onChange={e => setPassword(e.target.value)}
              placeholder="At least 8 characters" required minLength={8}
              style={inputStyle} />
          </div>

          {!isLogin && (
            <>
              <div>
                <label style={labelStyle}>Repeat Password</label>
                <input type="password" autoComplete="new-password"
                  value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Enter your password again" required minLength={8}
                  style={inputStyle} />
              </div>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, color: '#cbd5e1', fontSize: 13, lineHeight: 1.5 }}>
                <input type="checkbox" checked={adult} onChange={e => setAdult(e.target.checked)}
                  required style={{ marginTop: 3, accentColor: '#2563eb' }} />
                <span>I confirm that I am 18 years or older. This service is restricted to adults.</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, color: '#cbd5e1', fontSize: 13, lineHeight: 1.5 }}>
                <input type="checkbox" checked={alerts} onChange={e => setAlerts(e.target.checked)}
                  style={{ marginTop: 3, accentColor: '#2563eb' }} />
                <span>I would like to receive email alerts and updates.</span>
              </label>
            </>
          )}

          {error && (
            <div role="alert" style={{
              background: '#450a0a', border: '1px solid #991b1b',
              borderRadius: 10, padding: '10px 14px',
              color: '#fca5a5', fontSize: 13,
            }}>{error}</div>
          )}

          <button type="submit" disabled={loading} style={{
            background: loading ? '#1e3a8a' : '#2563eb',
            color: '#fff', fontWeight: 800, fontSize: 15,
            padding: '14px', borderRadius: 12, border: 'none',
            cursor: loading ? 'not-allowed' : 'pointer', marginTop: 4,
          }}>
            {loading ? 'Please wait…' : (isLogin ? 'Sign In →' : 'Create Account →')}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <span style={{ fontSize: 13, color: '#64748b' }}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
          </span>
          <button type="button" onClick={switchMode} style={{
            background: 'none', border: 'none', color: '#2563eb',
            fontWeight: 700, fontSize: 13, cursor: 'pointer',
          }}>{isLogin ? 'Sign up free' : 'Sign in'}</button>
        </div>
      </div>

      <button type="button" onClick={() => navigate('home')} style={{
        background: 'none', border: 'none', color: '#64748b',
        fontSize: 13, marginTop: 20, cursor: 'pointer',
      }}>← Back to home</button>
    </div>
  )
}
