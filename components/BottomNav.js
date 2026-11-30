'use client'
import { useApp } from '../lib/context'

const NAV = [
  { id: 'home', icon: '⌂', label: 'Home' },
  { id: 'tools', icon: '✦', label: 'Tools' },
  { id: 'learn', icon: '▤', label: 'Learn' },
  { id: 'earn', icon: '↗', label: 'Earn' },
  { id: 'account', icon: '◉', label: 'Me' },
]

export default function BottomNav() {
  const { page, navigate } = useApp()
  return (
    <nav aria-label="Main navigation" style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50, background: 'rgba(8,15,32,.94)', backdropFilter: 'blur(18px)', borderTop: '1px solid #26344b', padding: '8px 14px calc(8px + env(safe-area-inset-bottom))' }}>
      <div style={{ maxWidth: 760, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-around', gap: 5 }}>
        {NAV.map(item => {
          const active = page === item.id || (item.id === 'earn' && ['jobs','affiliate','tasks','earnings'].includes(page)) || (item.id === 'learn' && ['learning','my_learning','skill','store','market'].includes(page)) || (item.id === 'tools' && ['chatbot','chatbot_builder'].includes(page)) || (item.id === 'account' && ['my_bots'].includes(page))
          return <button key={item.id} aria-label={item.label} aria-current={active ? 'page' : undefined} onClick={() => navigate(item.id)} style={{ position: 'relative', flex: 1, maxWidth: 142, minWidth: 0, minHeight: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '8px 6px', border: active ? '1px solid #31558c' : '1px solid transparent', borderRadius: 13, background: active ? '#1d3558' : 'transparent', color: active ? '#bfdbfe' : '#94a3b8', cursor: 'pointer', fontSize: 12, fontWeight: active ? 850 : 650 }}>
            <span aria-hidden style={{ fontSize: 18, lineHeight: 1 }}>{item.icon}</span>
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>
          </button>
        })}
      </div>
    </nav>
  )
}
