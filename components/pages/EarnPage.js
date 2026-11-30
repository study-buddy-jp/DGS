'use client'
import { useApp } from '../../lib/context'
import { formatKes } from '../../lib/currency'

const EARN_OPTIONS = [
  {
    icon: '📣',
    title: 'Promote Products',
    desc: 'Share affiliate links and earn 25-50% on every sale. Get paid every Friday via M-Pesa.',
    highlight: 'Up to 50% commission',
    page: 'affiliate',
    cta: 'Start Promoting',
  },
  {
    icon: '💼',
    title: 'Freelance Tasks',
    desc: 'Post or bid on micro-tasks. Get hired for writing, design, data entry and more.',
    highlight: `Earn ${formatKes(200)} – ${formatKes(10000)} per task`,
    page: 'tasks',
    cta: 'Browse Tasks',
  },
  {
    icon: '↗️',
    title: 'Find Remote Jobs',
    desc: 'Real remote and freelance jobs from top platforms, updated daily.',
    highlight: 'Earn in USD',
    page: 'jobs',
    cta: 'Browse Jobs',
  },
  {
    icon: '💵',
    title: 'My Earnings',
    desc: 'Track all your income, pending payouts and payment history.',
    highlight: 'Paid every Friday',
    page: 'earnings',
    cta: 'View Earnings',
  },
]

export default function EarnPage() {
  const { navigate, user } = useApp()

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 80 }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #064e3b, #059669)',
        padding: '28px 20px 24px',
      }}>
        <h1 style={{ fontSize: 24, fontWeight: 900, color: '#fff', marginBottom: 6 }}>💰 Earn Money</h1>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', lineHeight: 1.5 }}>
          Multiple ways to earn — promote products, complete tasks, or land a remote job.
        </p>
      </div>

      <div style={{ padding: '16px' }}>
        {!user && (
          <div style={{
            background: '#1e293b', border: '1px solid #2563eb',
            borderRadius: 14, padding: '14px 16px', marginBottom: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
          }}>
            <span style={{ fontSize: 13, color: '#93c5fd' }}>Sign in to track your earnings</span>
            <button
              onClick={() => navigate('login')}
              style={{
                background: '#2563eb', color: '#fff', fontWeight: 700,
                padding: '8px 16px', borderRadius: 8, border: 'none',
                cursor: 'pointer', fontSize: 12, flexShrink: 0,
              }}
            >Sign In</button>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {EARN_OPTIONS.map(opt => (
            <button
              key={opt.page}
              onClick={() => navigate(opt.page)}
              style={{
                background: '#1e293b', border: '1px solid #334155',
                borderRadius: 18, padding: '18px 16px',
                cursor: 'pointer', textAlign: 'left', width: '100%',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#059669' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#334155' }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12, flexShrink: 0,
                  background: '#0f172a', border: '1px solid #334155',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 22,
                }}>
                  {opt.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>{opt.title}</div>
                  <p style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.5, marginBottom: 8 }}>{opt.desc}</p>
                  <span style={{
                    background: '#052e16', color: '#22c55e',
                    fontSize: 11, fontWeight: 700, padding: '3px 10px',
                    borderRadius: 999, border: '1px solid #166534',
                  }}>
                    {opt.highlight}
                  </span>
                </div>
                <div style={{ color: '#334155', fontSize: 18, flexShrink: 0, alignSelf: 'center' }}>›</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
