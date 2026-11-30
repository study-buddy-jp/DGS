import { post, setToken, setUser, clearToken, getToken, getUser } from './api'

export { getUser, getToken }

export async function login(email, password) {
  const { ok, data } = await post('/login', { email, password })
  if (ok && data.token) {
    setToken(data.token)
    setUser(data.me || { email })
    return { ok: true, user: data.me }
  }
  return { ok: false, error: data.error || 'Login failed' }
}

export async function signup(name, email, password) {
  const { ok, data } = await post('/signup', { name, email, password })
  if (ok && data.token) {
    setToken(data.token)
    setUser(data.me || { email, name })
    return { ok: true, user: data.me }
  }
  return { ok: false, error: data.error || 'Sign up failed' }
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
