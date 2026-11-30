import { post, setToken, setUser, clearToken, getToken, getUser } from './api'

export { getUser, getToken }

export async function login(email, password) {
  const { ok, data } = await post('/login', { email, password })
  if (ok && data.token) {
    setToken(data.token)
    setUser(data.me || { email })
    return { ok: true, user: data.me }
  }
  if (data.verification_required) {
    return { ok: false, verificationRequired: true, email: data.email || email, error: data.error }
  }
  return { ok: false, error: data.error || 'Login failed' }
}

export async function signup(details, email, password) {
  // Keep positional arguments supported for any older callers while the
  // registration page sends the complete legacy signup payload.
  const payload = typeof details === 'object' && details !== null
    ? details
    : { name: details, email, password }
  const { ok, data } = await post('/signup', payload)
  if (ok && data.token) {
    setToken(data.token)
    setUser(data.me || { email: payload.email, name: payload.name })
    return { ok: true, user: data.me }
  }
  if (data.verification_required) {
    return { ok: false, verificationRequired: true, email: data.email || payload.email, error: data.error }
  }
  return { ok: false, error: data.error || 'Sign up failed' }
}

export async function verifyEmail(email, code) {
  const { ok, data } = await post('/verify-email', { email, code })
  if (ok && data.token) {
    setToken(data.token)
    setUser(data.me || { email })
    return { ok: true, user: data.me }
  }
  return { ok: false, error: data.error || 'Verification failed' }
}

export async function resendVerification(email) {
  const { ok, data } = await post('/resend-verification', { email })
  return { ok, error: data.error || data.message || (ok ? '' : 'Could not resend the code.') }
}

export async function logout() {
  await post('/logout')
  clearToken()
}

export async function refreshMe() {
  const { ok, data } = await post('/me')
  // /me returns the member object directly (login/signup return it under "me").
  if (ok && data && data.email) {
    setUser(data)
    return data
  }
  return null
}
