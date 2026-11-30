'use client'
import { useApp } from '../../lib/context'
import { formatKes } from '../../lib/currency'

const FEATURES = [
  { icon: '🎓', title: 'Learn Skills',      desc: 'Courses from zero to pro with certificates', page: 'learn'    },
  { icon: '🛠️', title: 'AI Tools & Bots',  desc: 'Bots that solve real problems for your business', page: 'tools' },
  { icon: '💼', title: 'Find Jobs',         desc: 'Remote & freelance jobs updated daily',      page: 'jobs'     },
  { icon: '🛍️', title: 'Marketplace',      desc: 'Digital products, templates & tools',         page: 'store'   },
  { icon: '💵', title: 'Earn Money',        desc: 'Promote products and get paid every Friday',  page: 'earnings' },
  { icon: '👥', title: 'Community',         desc: 'Connect with 1000+ earners and builders',     page: 'community'},
]

const STATS = [
  { num: '1,000+', label: 'Learners' },
  { num: '25+',    label: 'Skills'   },
  { num: '500+',   label: 'Jobs'     },
  { num: `${formatKes(1000000)}+`,label: 'Earned'  },
]

export default function HomePage() {
  const { user, navigate } = useApp()

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 80 }}>

      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 50%, #0f172a 100%)',
        padding: '48px 20px 36px',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: -60, right: -60,
          width: 200, height: 200, borderRadius: '50%',
          background: 'rgba(255,255,255,0.05)',
        }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10,
              background: '#2563eb', border: '2px solid rgba(255,255,255,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20,
            }}>⚡</div>
            <div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>DIGITAL GROWTH STUDIO</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>Build. Grow. Earn.</div>
            </div>
          </div>

          <h1 style={{ fontSize: 28, fontWeight: 900, color: '#fff', lineHeight: 1.2, marginBottom: 10 }}>
            {user ? `Welcome back, ${(user.name || user.email || '').split(' ')[0]} 👋` : 'Your Digital Career Starts Here'}
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
            Learn in-demand skills, use AI tools, find remote jobs and earn money — all in one place.
          </p>

          {!user && (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                onClick={() => navigate('signup')}
                style={{
                  background: '#fff', color: '#1e3a8a', fontWeight: 800,
                  padding: '12px 24px', borderRadius: 12, border: 'none',
                  cursor: 'pointer', fontSize: 14,
                }}
              >
                Get Started Free →
              </button>
              <button
                onClick={() => navigate('login')}
                style={{
                  background: 'rgba(255,255,255,0.15)', color: '#fff',
                  fontWeight: 700, padding: '12px 24px', borderRadius: 12,
                  border: '1px solid rgba(255,255,255,0.3)',
                  cursor: 'pointer', fontSize: 14, backdropFilter: 'blur(8px)',
                }}
              >
                Sign In
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div style={{ padding: '0 16px', marginTop: -20 }}>
        <div style={{
          background: '#1e293b', borderRadius: 16, padding: '16px 8px',
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
          border: '1px solid #334155',
        }}>
          {STATS.map(s => (
            <div key={s.label} style={{ textAlign: 'center', padding: '4px 0' }}>
              <div style={{ fontSize: 16, fontWeight: 900, color: '#2563eb' }}>{s.num}</div>
              <div style={{ fontSize: 10, color: '#64748b', fontWeight: 600, marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features grid */}
      <div style={{ padding: '24px 16px 0' }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', marginBottom: 14 }}>
          Everything you need 🚀
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {FEATURES.map(f => (
            <button
              key={f.page}
              onClick={() => navigate(f.page)}
              style={{
                background: '#1e293b', border: '1px solid #334155',
                borderRadius: 16, padding: '16px 14px', cursor: 'pointer',
                textAlign: 'left', transition: 'all 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#2563eb'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#334155'}
            >
              <div style={{ fontSize: 24, marginBottom: 8 }}>{f.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>{f.title}</div>
              <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.4 }}>{f.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* CTA banner */}
      {!user && (
        <div style={{ padding: '24px 16px 0' }}>
          <div style={{
            background: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
            borderRadius: 20, padding: '24px 20px',
          }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#fff', marginBottom: 6 }}>
              Join 1,000+ digital earners
            </div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', marginBottom: 18 }}>
              Free account. Start learning and earning today.
            </div>
            <button
              onClick={() => navigate('signup')}
              style={{
                background: '#fff', color: '#1e3a8a', fontWeight: 800,
                padding: '12px 28px', borderRadius: 12, border: 'none',
                cursor: 'pointer', fontSize: 14, width: '100%',
              }}
            >
              Create Free Account →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
