'use client'
import { useEffect, useState } from 'react'
import { useApp } from '../lib/context'

export default function PWAInstallPrompt() {
  const { page } = useApp()
  const [installPrompt, setInstallPrompt] = useState(null)
  const [installed, setInstalled] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [platform, setPlatform] = useState('unknown')

  useEffect(() => {
    const ua = window.navigator.userAgent || ''
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    const isAndroid = /Android/i.test(ua)
    setPlatform(isAndroid ? 'android' : isIOS ? 'ios' : 'other')

    const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
    if (standalone) setInstalled(true)

    const onBeforeInstall = (event) => {
      event.preventDefault()
      setInstallPrompt(event)
    }
    const onInstalled = () => {
      setInstalled(true)
      setInstallPrompt(null)
      setShowHelp(false)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch((error) => {
        console.error('DGS service worker registration failed:', error)
      })
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  useEffect(() => {
    if (!['chats', 'learn', 'my_learning'].includes(page)) return
    const openInstall = () => { install() }
    window.addEventListener('dgs-install-app', openInstall)
    return () => window.removeEventListener('dgs-install-app', openInstall)
  }, [page, installPrompt, platform])

  const isChatPage = ['chats', 'learn', 'my_learning'].includes(page)
  if (installed || (!isChatPage && platform === 'other' && !installPrompt)) return null

  async function install() {
    if (installPrompt) {
      try {
        await installPrompt.prompt()
        const choice = await installPrompt.userChoice
        setInstallPrompt(null)
        if (choice?.outcome === 'accepted') setShowHelp(false)
        else setShowHelp(true)
      } catch (error) {
        console.error('DGS install prompt failed:', error)
        setShowHelp(true)
      }
      return
    }
    setShowHelp(value => !value)
  }

  const isAndroid = platform === 'android'
  const helpTitle = isAndroid ? 'Install DGS on Android' : 'Add DGS to your Home Screen'
  const helpText = isAndroid
    ? 'In Chrome, tap the three-dot menu (⋮) and choose “Install app”. If that option is not shown yet, choose “Add to Home screen” if available, then confirm Add.'
    : 'Open this page in Safari, tap Share, choose “Add to Home Screen”, then tap Add.'

  return (
    <>
      {!isChatPage && <button
        type="button"
        onClick={install}
        aria-label="Install Digital Growth Studio app"
        style={{
          position: 'fixed',
          right: 16,
          bottom: 'calc(88px + env(safe-area-inset-bottom))',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          maxWidth: 'calc(100vw - 32px)',
          border: '1px solid #93c5fd',
          borderRadius: 999,
          padding: '12px 16px',
          background: 'linear-gradient(135deg,#2563eb,#1d4ed8)',
          color: '#fff',
          fontSize: 13,
          fontWeight: 850,
          boxShadow: '0 10px 30px #02061799',
          cursor: 'pointer',
        }}
      >
        <span aria-hidden>↓</span> Install
      </button>}

      {showHelp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={helpTitle}
          style={{
            position: 'fixed',
            right: 14,
            bottom: 'calc(148px + env(safe-area-inset-bottom))',
            zIndex: 101,
            width: 'min(340px,calc(100vw - 28px))',
            boxSizing: 'border-box',
            padding: 16,
            borderRadius: 16,
            border: '1px solid #45689f',
            background: '#101d33',
            color: '#f8fafc',
            boxShadow: '0 16px 45px #020617aa',
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 850, marginBottom: 8 }}>{helpTitle}</div>
          <p style={{ fontSize: 12, lineHeight: 1.65, color: '#cbd5e1', margin: '0 0 12px' }}>{helpText}</p>
          <button
            type="button"
            onClick={() => setShowHelp(false)}
            style={{ background: '#1d4ed8', color: '#fff', border: 0, borderRadius: 9, padding: '9px 13px', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
          >
            Got it
          </button>
        </div>
      )}
    </>
  )
}
