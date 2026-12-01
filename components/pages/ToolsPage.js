'use client'
import { useApp } from '../../lib/context'
import { formatPriceLabel } from '../../lib/currency'

const TOOLS = [
  {
    id: 'chatbot',
    icon: '🤖',
    title: 'AI Chatbot Builder',
    desc: 'Build a 24/7 AI assistant for your business. Answers customer questions automatically.',
    badge: 'Popular',
    badgeColor: '#16a34a',
    price: 'From KES 500/mo',
    page: 'chatbot_builder',
  },
  {
    id: 'cv',
    icon: '📄',
    title: 'CV Writing Service',
    desc: 'Professional CV + cover letter written by experts. Stand out to employers.',
    badge: 'New',
    badgeColor: '#2563eb',
    price: 'From KES 500',
    page: 'cv',
  },
  {
    id: 'coaching',
    icon: '🎯',
    title: '1-on-1 Coaching',
    desc: 'Book a private session with a digital career expert. Get unstuck fast.',
    badge: 'Premium',
    badgeColor: '#7c3aed',
    price: 'From KES 500',
    page: 'coaching',
  },
  {
    id: 'jobs_sponsor',
    icon: '📢',
    title: 'Post a Job',
    desc: 'Reach thousands of skilled Kenyan freelancers. Hire talent fast.',
    badge: 'For Employers',
    badgeColor: '#b45309',
    price: 'From KES 500',
    page: 'post_job',
  },
  {
    id: 'store',
    icon: '🛍️',
    title: 'Digital Store',
    desc: 'Templates, ebooks, code kits, prompt packs — pay once, yours forever.',
    badge: null,
    price: 'From KES 99',
    page: 'store',
  },
  {
    id: 'community',
    icon: '👥',
    title: 'Community',
    desc: 'Connect with 1000+ earners and digital builders. Post your skills, find clients.',
    badge: 'Free',
    badgeColor: '#16a34a',
    price: 'Free / KES 300 premium',
    page: 'community',
  },
]

export default function ToolsPage() {
  const { navigate, user } = useApp()

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 80 }}>
      {/* Header */}
      <div style={{ padding: '24px 20px 16px', background: '#0f172a', borderBottom: '1px solid #1e293b' }}>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: '#f1f5f9' }}>🛠️ AI Studio & Services</h1>
        <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
          AI assistants and practical paid services for individuals and businesses
        </p>
      </div>

      <div style={{ padding: '16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {TOOLS.map(t => (
            <button
              key={t.id}
              onClick={() => navigate(t.page)}
              style={{
                background: '#1e293b', border: '1px solid #334155',
                borderRadius: 18, padding: '18px 16px',
                cursor: 'pointer', textAlign: 'left', width: '100%',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#2563eb'; e.currentTarget.style.background = '#1e3a5f' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#334155'; e.currentTarget.style.background = '#1e293b' }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12, flexShrink: 0,
                  background: '#0f172a', border: '1px solid #334155',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 22,
                }}>
                  {t.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 15, fontWeight: 800, color: '#f1f5f9' }}>{t.title}</span>
                    {t.badge && (
                      <span style={{
                        background: t.badgeColor + '22', color: t.badgeColor,
                        fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 999,
                        border: `1px solid ${t.badgeColor}44`,
                      }}>
                        {t.badge}
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.5, marginBottom: 8 }}>{t.desc}</p>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#22c55e' }}>{formatPriceLabel(t.price)}</span>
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
