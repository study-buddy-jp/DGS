'use client'
import { useApp } from '../lib/context'

const NAV = [
  { id: 'home',    icon: '⌂',  label: 'Home'    },
  { id: 'tools',   icon: '🛠️', label: 'Tools'   },
  { id: 'learn',   icon: '🎓', label: 'Learn'   },
  { id: 'earn',    icon: '💰', label: 'Earn'    },
  { id: 'account', icon: '👤', label: 'Me'      },
]

export default function BottomNav() {
  const { page, navigate } = useApp()

  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50,
      background: 'rgba(15,23,42,0.97)',
      backdropFilter: 'blur(12px)',
      borderTop: '1px solid #1e293b',
      paddingBottom: 'env(safe-area-inset-bottom)',
      display: 'flex',
    }}>
      {NAV.map(n => {
        const active = page === n.id || (n.id === 'earn' && ['jobs','affiliate','tasks','earnings'].includes(page))
          || (n.id === 'learn' && ['learning','my_learning','skill','store'].includes(page))
          || (n.id === 'tools' && ['chatbot','chatbot_builder'].includes(page))
          || (n.id === 'account' && ['my_bots'].includes(page))
        return (
          <button
            key={n.id}
            onClick={() => navigate(n.id)}
            style={{
              flex: 1, padding: '10px 4px 8px',
              background: 'none', border: 'none', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
              color: active ? '#2563eb' : '#64748b',
              transition: 'color 0.15s',
            }}
          >
            <span style={{ fontSize: 20 }}>{n.icon}</span>
            <span style={{ fontSize: 10, fontWeight: active ? 700 : 500, letterSpacing: 0.3 }}>
              {n.label}
            </span>
            {active && (
              <span style={{
                width: 20, height: 2, background: '#2563eb',
                borderRadius: 1, position: 'absolute', bottom: 0,
              }} />
            )}
          </button>
        )
      })}
    </nav>
  )
}
