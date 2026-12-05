'use client'
import { useApp } from '../../lib/context'

const GROUPS = [
  {
    title: 'Run your business',
    subtitle: 'The everyday tools to keep work organized.',
    items: [
      { icon: '🧾', title: 'Sales, invoices & quotations', detail: 'Create and track customer transactions.', page: null, status: 'Coming next' },
      { icon: '📦', title: 'Products & inventory', detail: 'Organize products, prices and stock.', page: 'store', status: 'Marketplace available' },
      { icon: '👥', title: 'Customers & follow-ups', detail: 'Keep customer relationships in one place.', page: null, status: 'Coming next' },
      { icon: '📅', title: 'Appointments & bookings', detail: 'Manage service bookings and sessions.', page: 'coaching', status: 'Booking service available' },
    ],
  },
  {
    title: 'Get customers',
    subtitle: 'Promote your business and respond to enquiries.',
    items: [
      { icon: '🤖', title: 'AI customer assistant', detail: 'Set up a business chatbot using your own products and policies.', page: 'chatbot_builder', status: 'Available' },
      { icon: '📣', title: 'Marketing studio', detail: 'Prepare campaigns, product content and promotions.', page: null, status: 'Coming next' },
      { icon: '🛒', title: 'Sell on DGS', detail: 'List products and digital services in the marketplace.', page: 'store', status: 'Available' },
    ],
  },
  {
    title: 'Find work & measure progress',
    subtitle: 'Connect with opportunities and review your activity.',
    items: [
      { icon: '💼', title: 'Jobs & opportunities', detail: 'Discover work or reach potential employees.', page: 'jobs', status: 'Available' },
      { icon: '📊', title: 'Business analytics', detail: 'Review sales, orders and business performance.', page: null, status: 'Coming next' },
      { icon: '🧰', title: 'Professional services', detail: 'Find providers for complex business tasks.', page: 'store', status: 'Marketplace available' },
      { icon: '💬', title: 'Tech Community', detail: 'Join AI technology personalities for playful debates, practical help and collaborative projects.', page: 'learn', status: 'AI community' },
    ],
  },
]

export default function BusinessHubPage() {
  const { navigate, user } = useApp()
  return (
    <main style={{ minHeight: '100vh', background: '#080f20', color: '#f8fafc', paddingBottom: 'calc(100px + env(safe-area-inset-bottom))' }}>
      <header style={{ padding: '28px 20px 22px', background: 'radial-gradient(circle at 90% 0%,#1d4ed855,transparent 38%),linear-gradient(135deg,#142747,#0b1425)', borderBottom: '1px solid #263b5d' }}>
        <div style={{ maxWidth: 980, margin: '0 auto' }}>
          <div style={{ color: '#93c5fd', fontSize: 10, fontWeight: 850, letterSpacing: 1.7, textTransform: 'uppercase', marginBottom: 9 }}>DGS workspace</div>
          <h1 style={{ fontSize: 'clamp(26px,5vw,38px)', fontWeight: 900, letterSpacing: -1, margin: '0 0 9px' }}>Business Hub</h1>
          <p style={{ color: '#c0cde0', fontSize: 13, lineHeight: 1.7, maxWidth: 620, margin: 0 }}>A connected workspace for selling, serving customers, finding opportunities and managing your business as DGS tools expand.</p>
          {!user && <button onClick={() => navigate('signup')} style={{ marginTop: 16, border: 0, borderRadius: 11, padding: '11px 15px', background: '#2563eb', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>Create an account</button>}
        </div>
      </header>
      <div style={{ maxWidth: 980, margin: '0 auto', padding: 18 }}>
        {GROUPS.map(group => (
          <section key={group.title} style={{ marginBottom: 28 }}>
            <div style={{ marginBottom: 12 }}>
              <h2 style={{ fontSize: 18, fontWeight: 850, margin: '0 0 5px' }}>{group.title}</h2>
              <p style={{ color: '#94a3b8', fontSize: 12, margin: 0 }}>{group.subtitle}</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', gap: 11 }}>
              {group.items.map(item => (
                <button key={item.title} onClick={() => item.page ? navigate(item.page) : undefined} disabled={!item.page} style={{ textAlign: 'left', display: 'flex', gap: 12, alignItems: 'flex-start', padding: 15, borderRadius: 16, border: '1px solid #293a54', background: '#101b2e', color: 'inherit', cursor: item.page ? 'pointer' : 'default', opacity: item.page ? 1 : .82 }}>
                  <span style={{ width: 42, height: 42, flex: '0 0 42px', display: 'grid', placeItems: 'center', borderRadius: 12, background: '#1d3558', fontSize: 21 }}>{item.icon}</span>
                  <span style={{ minWidth: 0, flex: 1 }}>
                    <span style={{ display: 'block', fontSize: 13, fontWeight: 850, marginBottom: 5 }}>{item.title}</span>
                    <span style={{ display: 'block', color: '#94a3b8', fontSize: 11, lineHeight: 1.55, marginBottom: 8 }}>{item.detail}</span>
                    <span style={{ display: 'inline-block', color: item.page ? '#86efac' : '#fcd34d', fontSize: 10, fontWeight: 800 }}>{item.status}</span>
                  </span>
                  {item.page && <span aria-hidden style={{ color: '#64748b' }}>›</span>}
                </button>
              ))}
            </div>
          </section>
        ))}
        <section style={{ border: '1px solid #2d4569', borderRadius: 18, padding: 17, background: 'linear-gradient(130deg,#14243b,#101a2c)' }}>
          <h2 style={{ fontSize: 15, fontWeight: 850, margin: '0 0 7px' }}>One connected business workspace</h2>
          <p style={{ color: '#a8b7cc', fontSize: 12, lineHeight: 1.65, margin: 0 }}>DGS is bringing business operations, AI automation, marketing and professional services together. Features marked “Coming next” are planned and are not yet available for use or purchase.</p>
        </section>
      </div>
    </main>
  )
}
