'use client'
import { useRef, useState } from 'react'
import { useApp } from '../lib/context'

const NAV = [
  { id: 'home', icon: '⌂', label: 'Home' },
  { id: 'chats', icon: '☏', label: 'Chats' },
  { id: 'store', icon: '▦', label: 'Market' },
  { id: 'tools', icon: '✦', label: 'AI Studio' },
  { id: 'business_hub', icon: '▣', label: 'Business' },
  { id: 'account', icon: '◉', label: 'Me' },
]

export default function BottomNav() {
  const { page, navigate } = useApp()
  const [pressed, setPressed] = useState(null)
  const [locked, setLocked] = useState(false)
  const lockRef = useRef(false)

  function handleTabPress(id) {
    // Ignore rapid repeat taps while the first navigation is being acknowledged.
    if (lockRef.current) return
    lockRef.current = true
    setLocked(true)
    setPressed(id)
    navigate(id)
    window.setTimeout(() => {
      setPressed(null)
      setLocked(false)
      lockRef.current = false
    }, 420)
  }

  return (
    <nav aria-label="Main navigation" style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50, background: 'rgba(8,15,32,.96)', backdropFilter: 'blur(18px)', borderTop: '1px solid #26344b', padding: '8px 10px calc(8px + env(safe-area-inset-bottom))' }}>
      <style>{`
        @keyframes dgs-tab-press {
          0% { transform: scale(1); }
          38% { transform: scale(.92); }
          72% { transform: scale(1.035); }
          100% { transform: scale(1); }
        }
        .dgs-nav-tab:focus-visible { outline: 2px solid #60a5fa; outline-offset: 2px; }
        .dgs-nav-tab:disabled { cursor: wait; }
      `}</style>
      <div style={{ maxWidth: 760, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-around', gap: 5 }}>
        {NAV.map(item => {
          const active = page === item.id || (item.id === 'chats' && ['learn','my_learning'].includes(page)) || (item.id === 'store' && ['market','affiliate'].includes(page)) || (item.id === 'business_hub' && ['jobs','post_job','earn','earnings','tasks','coaching','cv','learn','my_learning'].includes(page)) || (item.id === 'tools' && ['chatbot','chatbot_builder'].includes(page)) || (item.id === 'account' && ['my_bots'].includes(page))
          const isPressed = pressed === item.id
          return <button
            className="dgs-nav-tab"
            key={item.id}
            type="button"
            aria-label={item.label}
            aria-current={active ? 'page' : undefined}
            aria-busy={isPressed ? 'true' : undefined}
            disabled={locked}
            onClick={() => handleTabPress(item.id)}
            style={{
              position: 'relative', overflow: 'hidden', flex: 1, maxWidth: 142, minWidth: 0,
              minHeight: 48, display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 7, padding: '8px 4px',
              border: active || isPressed ? '1px solid #4778bd' : '1px solid transparent',
              borderRadius: 13,
              background: isPressed ? '#294d7d' : active ? '#1d3558' : 'transparent',
              color: active || isPressed ? '#dbeafe' : '#94a3b8',
              cursor: locked ? 'wait' : 'pointer', fontSize: 11, fontWeight: active ? 850 : 650,
              transform: isPressed ? 'scale(.94)' : 'scale(1)',
              boxShadow: isPressed ? '0 0 0 4px rgba(59,130,246,.16), 0 5px 16px rgba(37,99,235,.2)' : 'none',
              transition: 'transform 150ms ease, background 150ms ease, box-shadow 150ms ease, color 150ms ease',
              WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation',
            }}
          >
            <span aria-hidden style={{ fontSize: 17, lineHeight: 1, transform: isPressed ? 'scale(1.12)' : 'scale(1)', transition: 'transform 150ms ease' }}>{item.icon}</span>
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>
            {isPressed && <span aria-hidden style={{ position: 'absolute', inset: 0, borderRadius: 13, background: 'radial-gradient(circle, rgba(147,197,253,.22), transparent 70%)', pointerEvents: 'none' }} />}
          </button>
        })}
      </div>
    </nav>
  )
}
