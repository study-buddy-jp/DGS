'use client'
import { useState } from 'react'
import { useApp } from '../../lib/context'
import { login, signup, verifyEmail, resendVerification } from '../../lib/auth'

const inputStyle = {
  width: '100%', boxSizing: 'border-box', background: '#0f172a',
  border: '1px solid #334155', borderRadius: 12, padding: '12px 14px',
  color: '#f1f5f9', fontSize: 14, outline: 'none',
}
const labelStyle = {
  fontSize: 12, fontWeight: 600, color: '#94a3b8',
  marginBottom: 6, display: 'block',
}
const countryCodes = [
  ['Kenya', '+254'], ['Uganda', '+256'], ['Tanzania', '+255'], ['Rwanda', '+250'],
  ['Ethiopia', '+251'], ['Nigeria', '+234'], ['Ghana', '+233'], ['South Africa', '+27'],
  ['United States', '+1'], ['Canada', '+1'], ['United Kingdom', '+44'], ['Ireland', '+353'],
  ['Australia', '+61'], ['New Zealand', '+64'], ['India', '+91'], ['Pakistan', '+92'],
  ['Bangladesh', '+880'], ['United Arab Emirates', '+971'], ['Saudi Arabia', '+966'],
  ['Qatar', '+974'], ['Germany', '+49'], ['France', '+33'], ['Italy', '+39'],
  ['Spain', '+34'], ['Netherlands', '+31'], ['Belgium', '+32'], ['Sweden', '+46'],
  ['Norway', '+47'], ['Denmark', '+45'], ['Switzerland', '+41'], ['Turkey', '+90'],
  ['China', '+86'], ['Japan', '+81'], ['South Korea', '+82'], ['Singapore', '+65'],
  ['Malaysia', '+60'], ['Indonesia', '+62'], ['Philippines', '+63'], ['Brazil', '+55'],
  ['Mexico', '+52'], ['Egypt', '+20'], ['Other / international', '+'],
]

export default function AuthPage({ mode = 'login' }) {
  const { login: ctxLogin, navigate } = useApp()
  const [isLogin, setIsLogin] = useState(mode === 'login')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [phoneCountryCode, setPhoneCountryCode] = useState('+254')
  const [goal, setGoal] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [adult, setAdult] = useState(false)
  const [alerts, setAlerts] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [verificationPending, setVerificationPending] = useState(false)
  const [verificationCode, setVerificationCode] = useState('')
  const [resending, setResending] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    let internationalPhone = ''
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
      const digits = phone.replace(/\D/g, '').replace(/^0+/, '')
      if (digits.length < 6 || digits.length > 14) {
        setError('Enter a valid contact number for the selected country.')
        return
      }
      internationalPhone = phoneCountryCode === '+'
        ? `+${digits}`
        : `${phoneCountryCode}${digits}`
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
            phone: internationalPhone,
            goal: goal.trim(),
            alerts,
          })
      if (res.ok) {
        ctxLogin(res.user)
        navigate('home')
      } else if (res.verificationRequired) {
        setEmail(res.email || email.trim())
        setVerificationPending(true)
        setError(res.error || 'Check your email for the six-digit verification code.')
      } else {
        setError(res.error || (isLogin ? 'Login failed' : 'Sign up failed'))
      }
    } catch {
      setError('We could not reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleVerify(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await verifyEmail(email.trim(), verificationCode.trim())
      if (res.ok) {
        ctxLogin(res.user)
        navigate('home')
      } else {
        setError(res.error || 'Verification failed')
      }
    } catch {
      setError('We could not reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    setError('')
    setResending(true)
    try {
      const res = await resendVerification(email.trim())
      setError(res.ok ? 'A new code has been sent. Check your inbox and spam folder.' : res.error)
    } catch {
      setError('We could not reach the server. Please try again.')
    } finally {
      setResending(false)
    }
  }

  function switchMode() {
    setIsLogin(!isLogin)
    setVerificationPending(false)
    setVerificationCode('')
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
          {verificationPending ? 'Verify your email' : (isLogin ? 'Welcome back' : 'Create your account')}
        </h2>
        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
          {verificationPending
            ? `Enter the six-digit code sent to ${email}. The code expires after 15 minutes.`
            : (isLogin ? 'Sign in to continue' : 'Complete the details below to register.')}
        </p>

        {verificationPending ? (
          <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={labelStyle}>Email verification code</label>
              <input type="text" inputMode="numeric" autoComplete="one-time-code"
                value={verificationCode} onChange={e => setVerificationCode(e.target.value.replace(/\\D/g, '').slice(0, 6))}
                placeholder="000000" required minLength={6} maxLength={6}
                style={{ ...inputStyle, letterSpacing: 8, textAlign: 'center', fontSize: 20 }} />
            </div>
            {error && <div role="alert" style={{ background: '#450a0a', border: '1px solid #991b1b', borderRadius: 10, padding: '10px 14px', color: '#fca5a5', fontSize: 13 }}>{error}</div>}
            <button type="submit" disabled={loading || verificationCode.length !== 6} style={{ background: loading ? '#1e3a8a' : '#2563eb', color: '#fff', fontWeight: 800, fontSize: 15, padding: 14, borderRadius: 12, border: 'none', cursor: loading ? 'not-allowed' : 'pointer' }}>
              {loading ? 'Verifying…' : 'Verify Email →'}
            </button>
            <button type="button" onClick={handleResend} disabled={resending} style={{ background: 'none', border: 'none', color: '#60a5fa', fontWeight: 700, cursor: resending ? 'not-allowed' : 'pointer' }}>
              {resending ? 'Sending…' : 'Resend verification code'}
            </button>
            <button type="button" onClick={() => { setVerificationPending(false); setVerificationCode(''); setError('') }} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
              Use a different email / go back
            </button>
          </form>
        ) : (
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
                <label style={labelStyle}>WhatsApp / Contact Phone Number</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(132px, 0.9fr) minmax(0, 1.4fr)', gap: 8 }}>
                  <select aria-label="Phone country code" value={phoneCountryCode}
                    onChange={e => setPhoneCountryCode(e.target.value)}
                    style={{ ...inputStyle, padding: '12px 8px' }}>
                    {countryCodes.map(([country, code]) => (
                      <option key={country} value={code} style={{ background: '#0f172a' }}>
                        {country} ({code})
                      </option>
                    ))}
                  </select>
                  <input type="tel" inputMode="tel" autoComplete="tel-national" value={phone}
                    onChange={e => setPhone(e.target.value)} placeholder="712 345 678"
                    required style={inputStyle} />
                </div>
                <p style={{ color: '#64748b', fontSize: 11, margin: '6px 0 0' }}>
                  Choose your country code. We’ll save your number in international format.
                </p>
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
        )}

        {!verificationPending && <div style={{ textAlign: 'center', marginTop: 20 }}>
          <span style={{ fontSize: 13, color: '#64748b' }}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
          </span>
          <button type="button" onClick={switchMode} style={{
            background: 'none', border: 'none', color: '#2563eb',
            fontWeight: 700, fontSize: 13, cursor: 'pointer',
          }}>{isLogin ? 'Sign up free' : 'Sign in'}</button>
        </div>}
      </div>

      <button type="button" onClick={() => navigate('home')} style={{
        background: 'none', border: 'none', color: '#64748b',
        fontSize: 13, marginTop: 20, cursor: 'pointer',
      }}>← Back to home</button>
    </div>
  )
}
