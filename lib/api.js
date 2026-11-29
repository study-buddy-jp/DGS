const API = process.env.NEXT_PUBLIC_API_URL || 'https://skillsacademy.onrender.com'

export function getToken() {
  if (typeof window === 'undefined') return ''
  return localStorage.getItem('dgs_token') || ''
}

export function setToken(token) {
  localStorage.setItem('dgs_token', token)
}

export function clearToken() {
  localStorage.removeItem('dgs_token')
  localStorage.removeItem('dgs_user')
}

export function getUser() {
  if (typeof window === 'undefined') return null
  try {
    return JSON.parse(localStorage.getItem('dgs_user') || 'null')
  } catch { return null }
}

export function setUser(user) {
  localStorage.setItem('dgs_user', JSON.stringify(user))
}

export async function api(method, path, body = null) {
  const token = getToken()
  const opts = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Web-App': '1',
      ...(token ? { 'X-Token': token } : {}),
    },
  }
  if (body) opts.body = JSON.stringify(body)
  try {
    const res = await fetch(`${API}${path}`, opts)
    const data = await res.json().catch(() => ({}))
    return { ok: res.ok, status: res.status, data }
  } catch (e) {
    return { ok: false, status: 0, data: { error: 'Network error' } }
  }
}

export async function post(path, body = {}) {
  return api('POST', path, body)
}

export async function get(path) {
  return api('GET', path)
}
