'use client'
import { useEffect, useState } from 'react'

export default function PWAInstallPrompt() {
  const [installPrompt, setInstallPrompt] = useState(null)
  const [installed, setInstalled] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [iosSafari, setIosSafari] = useState(false)

  useEffect(() => {
    const ua = window.navigator.userAgent || ''
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua)
    setIosSafari(isIOS && isSafari)

    const onBeforeInstall = (event) => {
      event.preventDefault()
      setInstallPrompt(event)
    }
    const onInstalled = () => {
      setInstalled(true)
      setInstallPrompt(null)
      setShowHelp(false)
    }
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) setInstalled(true)
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {})
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (installed || (!installPrompt && !iosSafari)) return null

  const install = async () => {
    if (installPrompt) {
      await installPrompt.prompt()
      await installPrompt.userChoice
      setInstallPrompt(null)
      return
    }
    setShowHelp(value => !value)
  }

  return (
    <>
      <button onClick={install} style={{ position: 'fixed', right: 18, bottom: 'calc(82px + env(safe-area-inset-bottom))', zIndex: 60, display: 'flex', alignItems: 'center', gap: 8, border: '1px solid #60a5fa', borderRadius: 999, padding: '11px 15px', background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', color: '#fff', fontSize: 12, fontWeight: 850, boxShadow: '0 10px 30px #02061799', cursor: 'pointer' }}>
        <span aria-hidden>↓</span> Install DGS App
      </button>
      {showHelp && <div role="dialog" aria-label="Install DGS on iPhone" style={{ position: 'fixed', right: 14, bottom: 'calc(142px + env(safe-area-inset-bottom))', zIndex: 61, width: 'min(320px,calc(100vw - 28px))', boxSizing: 'border-box', padding: 16, borderRadius: 16, border: '1px solid #45689f', background: '#101d33', color: '#f8fafc', boxShadow: '0 16px 45px #020617aa' }}>
        <div style={{ fontSize: 14, fontWeight: 850, marginBottom: 8 }}>Add DGS to your Home Screen</div>
        <p style={{ fontSize: 12, lineHeight: 1.6, color: '#cbd5e1', margin: '0 0 12px' }}>In Safari, tap the Share button, choose “Add to Home Screen”, then tap “Add”. DGS will appear alongside your other apps.</p>
        <button onClick={() => setShowHelp(false)} style={{ background: '#1d4ed8', color: '#fff', border: 0, borderRadius: 9, padding: '8px 12px', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}>Got it</button>
      </div>}
    </>
  )
}
