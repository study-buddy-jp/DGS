const CACHE_NAME = 'dgs-shell-v3'
const APP_SHELL = ['/', '/manifest.json', '/icon.svg']

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('dgs-shell-') && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone()
          caches.open(CACHE_NAME).then(cache => cache.put('/', copy))
        }
        return response
      }).catch(() => caches.match('/') )
    )
  }
})


self.addEventListener('push', event => {
  let payload = {}
  try { payload = event.data ? event.data.json() : {} } catch {
    payload = { title: 'DGS notification', body: event.data ? event.data.text() : '' }
  }
  const title = payload.title || 'DGS notification'
  const options = {
    body: payload.body || 'You have a new update.',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: payload.call_id ? 'dgs-call-' + payload.call_id : 'dgs-message',
    renotify: Boolean(payload.call_id),
    requireInteraction: Boolean(payload.call_id),
    data: { url: payload.url || '/', call_id: payload.call_id || '' },
    actions: payload.call_id ? [{ action: 'open', title: 'Open call' }] : []
  }
  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', event => {
  event.notification.close()
  const target = new URL(event.notification.data?.url || '/', self.location.origin)
  target.searchParams.set('page', 'chats')
  target.searchParams.set('dgsCommunity', '1')
  if (event.notification.data?.call_id) target.searchParams.set('dgsCall', event.notification.data.call_id)
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const client of windows) {
      if ('focus' in client) {
        await client.focus()
        if ('navigate' in client) await client.navigate(target.href)
        return
      }
    }
    await self.clients.openWindow(target.href)
  })())
})
