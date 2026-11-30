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


const countryCodes = [["KE","Kenya","+254"],["UG","Uganda","+256"],["TZ","Tanzania","+255"],["RW","Rwanda","+250"],["ET","Ethiopia","+251"],["NG","Nigeria","+234"],["GH","Ghana","+233"],["ZA","South Africa","+27"],["EG","Egypt","+20"],["US","United States","+1"],["CA","Canada","+1"],["GB","United Kingdom","+44"],["IE","Ireland","+353"],["AU","Australia","+61"],["NZ","New Zealand","+64"],["IN","India","+91"],["PK","Pakistan","+92"],["BD","Bangladesh","+880"],["PH","Philippines","+63"],["SG","Singapore","+65"],["MY","Malaysia","+60"],["ID","Indonesia","+62"],["TH","Thailand","+66"],["VN","Vietnam","+84"],["CN","China","+86"],["JP","Japan","+81"],["KR","South Korea","+82"],["AE","United Arab Emirates","+971"],["SA","Saudi Arabia","+966"],["QA","Qatar","+974"],["TR","Türkiye","+90"],["IL","Israel","+972"],["DE","Germany","+49"],["FR","France","+33"],["ES","Spain","+34"],["IT","Italy","+39"],["NL","Netherlands","+31"],["BE","Belgium","+32"],["CH","Switzerland","+41"],["AT","Austria","+43"],["SE","Sweden","+46"],["NO","Norway","+47"],["DK","Denmark","+45"],["FI","Finland","+358"],["PL","Poland","+48"],["PT","Portugal","+351"],["GR","Greece","+30"],["RU","Russia","+7"],["UA","Ukraine","+380"],["BR","Brazil","+55"],["MX","Mexico","+52"],["AR","Argentina","+54"],["CL","Chile","+56"],["CO","Colombia","+57"],["PE","Peru","+51"],["JM","Jamaica","+1"],["MA","Morocco","+212"],["DZ","Algeria","+213"],["SN","Senegal","+221"],["CI","Cote d'Ivoire","+225"],["CM","Cameroon","+237"],["ZM","Zambia","+260"],["ZW","Zimbabwe","+263"],["MW","Malawi","+265"],["MZ","Mozambique","+258"],["BW","Botswana","+267"],["NA","Namibia","+264"],["MU","Mauritius","+230"],["HK","Hong Kong","+852"],["TW","Taiwan","+886"]];

export default function AuthPage({ mode = 'login' }) {
  const { login: ctxLogin, navigate } = useApp()
  const [isLogin, setIsLogin] = useState(mode === 'login')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [countryCode, setCountryCode] = useState('+254')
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
      const enteredDigits = phone.replace(/\D/g, '')
      // Italy retains the leading zero in international numbers; most other selected countries use it only as a local trunk prefix.
      const localPhone = countryCode === '+39' ? enteredDigits : enteredDigits.replace(/^0+/, '')
      if (localPhone.length < 4 || localPhone.length > 14 || countryCode.replace(/\D/g, '').length + localPhone.length > 15) {
        setError('Enter a valid phone number for the selected country.')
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
            phone: countryCode + (countryCode === '+39' ? phone.replace(/\D/g, '') : phone.replace(/\D/g, '').replace(/^0+/, '')),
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
                <label style={labelStyle}>WhatsApp / Contact Phone Number</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <select aria-label="Country calling code" value={countryCode}
                    onChange={e => setCountryCode(e.target.value)}
                    style={{ ...inputStyle, width: '43%', minWidth: 132, padding: '12px 8px' }}>
                    {countryCodes.map(([iso, country, dial], index) => (
                      <option key={iso + index} value={dial}>{country} ({dial})</option>
                    ))}
                  </select>
                  <input type="tel" autoComplete="tel-national" value={phone}
                    onChange={e => setPhone(e.target.value)} placeholder="Your phone number"
                    required inputMode="tel" style={{ ...inputStyle, flex: 1, minWidth: 0 }} />
                </div>
                <p style={{ fontSize: 11, color: '#64748b', marginTop: 6 }}>
                  Select your country. Your number will be saved with its international calling code.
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
