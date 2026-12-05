'use client'
import { useEffect, useState } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'
import { formatKes } from '../../lib/currency'

const SHORTCUTS = [
  { icon: '🏢', title: 'Business Hub', detail: 'Manage and grow your business', page: 'business_hub', tint: '#047857' },
  { icon: '🤖', title: 'AI Studio', detail: 'Build business assistants and automations', page: 'tools', tint: '#6d28d9' },
  { icon: '🛍️', title: 'Marketplace', detail: 'Discover products and services', page: 'store', tint: '#b45309' },
  { icon: '💼', title: 'Opportunities', detail: 'Find jobs, clients and work', page: 'jobs', tint: '#047857' },
  { icon: '📣', title: 'Marketing & growth', detail: 'Promote products and reach customers', page: 'earn', tint: '#0e7490' },
  { icon: '👤', title: 'Your account', detail: 'Wallet, orders and subscriptions', page: 'account', tint: '#475569' },
]

const PILLARS = [
  { number: '01', title: 'Operate', text: 'Organize your business, customers and services.' },
  { number: '02', title: 'Automate', text: 'Use AI and connected tools to save time.' },
  { number: '03', title: 'Grow', text: 'Reach customers, sell and discover opportunities.' },
]

export default function HomePage() {
  const { user, navigate } = useApp()
  const firstName = (user?.name || user?.email || '').split(/[ @]/)[0]
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [storeLoading, setStoreLoading] = useState(true)
  const [storeUnavailable, setStoreUnavailable] = useState(false)

  useEffect(() => {
    let active = true
    post('/store/list', {}).then(result => {
      if (!active) return
      if (result.ok && Array.isArray(result.products)) {
        setFeaturedProducts(result.products.slice(0, 4))
      } else {
        setStoreUnavailable(true)
      }
    }).catch(() => {
      if (active) setStoreUnavailable(true)
    }).finally(() => {
      if (active) setStoreLoading(false)
    })
    return () => { active = false }
  }, [])

  return (
    <main style={{ minHeight: '100vh', background: '#080f20', color: '#f8fafc', paddingBottom: 'calc(104px + env(safe-area-inset-bottom))' }}>
      <div style={{ maxWidth: 1120, margin: '0 auto', padding: '20px 18px 0' }}>
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 26 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <div style={{ width: 42, height: 42, borderRadius: 14, display: 'grid', placeItems: 'center', background: 'linear-gradient(145deg,#2563eb,#4f46e5)', boxShadow: '0 8px 30px #2563eb55', fontSize: 22 }}>✦</div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 900, letterSpacing: 1.2 }}>DGS</div>
              <div style={{ fontSize: 10, color: '#94a3b8', letterSpacing: 1.5 }}>DIGITAL GROWTH STUDIO</div>
            </div>
          </div>
          <button onClick={() => navigate(user ? 'account' : 'login')} style={{ border: '1px solid #293957', background: '#111c31', color: '#e2e8f0', padding: '10px 14px', borderRadius: 12, fontSize: 12, fontWeight: 750, cursor: 'pointer' }}>
            {user ? 'My account' : 'Sign in'}
          </button>
        </header>

        <section style={{ position: 'relative', overflow: 'hidden', borderRadius: 28, padding: 'clamp(26px,5vw,54px)', background: 'radial-gradient(circle at 88% 12%,#1d4ed866,transparent 34%), linear-gradient(125deg,#142747 0%,#101b32 58%,#111827 100%)', border: '1px solid #263b5d', boxShadow: '0 24px 70px #02061766' }}>
          <div style={{ position: 'absolute', width: 240, height: 240, borderRadius: '50%', border: '1px solid #60a5fa22', right: -80, bottom: -130, boxShadow: '0 0 0 28px #60a5fa08,0 0 0 58px #60a5fa06' }} />
          <div style={{ position: 'relative', maxWidth: 690 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#bfdbfe', fontSize: 11, fontWeight: 800, letterSpacing: 1.5, textTransform: 'uppercase', background: '#2563eb22', border: '1px solid #3b82f655', padding: '8px 11px', borderRadius: 99, marginBottom: 20 }}>
              <span style={{ width: 7, height: 7, borderRadius: 9, background: '#60a5fa' }} /> Your all-in-one growth platform
            </div>
            <h1 style={{ fontSize: 'clamp(34px,6vw,60px)', lineHeight: 1.04, letterSpacing: -2.2, fontWeight: 900, margin: '0 0 18px' }}>
              {user ? <>Welcome back,<br /><span style={{ color: '#93c5fd' }}>{firstName}.</span></> : <>Build your future.<br /><span style={{ color: '#93c5fd' }}>Grow without limits.</span></>}
            </h1>
            <p style={{ maxWidth: 590, color: '#c0cde0', fontSize: 15, lineHeight: 1.75, margin: '0 0 26px' }}>
              Run your business, automate customer service, discover opportunities and access useful digital services — all from one connected platform.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 11 }}>
              <button onClick={() => navigate(user ? 'tools' : 'signup')} style={{ background: 'linear-gradient(135deg,#3b82f6,#2563eb)', color: '#fff', border: 0, borderRadius: 13, padding: '14px 19px', fontWeight: 850, fontSize: 13, cursor: 'pointer', boxShadow: '0 9px 26px #2563eb55' }}>
                {user ? 'Explore DGS tools' : 'Get started'} <span aria-hidden>→</span>
              </button>
              <button onClick={() => navigate('business_hub')} style={{ background: '#ffffff0d', color: '#e2e8f0', border: '1px solid #64748b66', borderRadius: 13, padding: '14px 19px', fontWeight: 750, fontSize: 13, cursor: 'pointer' }}>
                Explore Business Hub
              </button>
            </div>
          </div>
        </section>

        <section style={{ marginTop: 34 }}>
          <div style={{ display: 'flex', alignItems: 'end', justifyContent: 'space-between', gap: 12, marginBottom: 15 }}>
            <div>
              <div style={{ color: '#60a5fa', fontSize: 10, letterSpacing: 1.8, fontWeight: 850, textTransform: 'uppercase', marginBottom: 7 }}>Your workspace</div>
              <h2 style={{ fontSize: 21, letterSpacing: -.5, fontWeight: 850 }}>Jump right in</h2>
            </div>
            <span style={{ color: '#64748b', fontSize: 11 }}>Explore DGS</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,245px),1fr))', gap: 12 }}>
            {SHORTCUTS.map(item => (
              <button key={item.page} onClick={() => navigate(item.page)} style={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', padding: 16, borderRadius: 18, border: '1px solid #24334c', background: 'linear-gradient(145deg,#121e33,#0e192b)', cursor: 'pointer', color: 'inherit' }}>
                <span style={{ flex: '0 0 46px', width: 46, height: 46, display: 'grid', placeItems: 'center', borderRadius: 14, background: item.tint + '25', border: '1px solid ' + item.tint + '66', fontSize: 22 }}>{item.icon}</span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: 14, fontWeight: 800, marginBottom: 4 }}>{item.title}</span>
                  <span style={{ display: 'block', fontSize: 11, color: '#94a3b8', lineHeight: 1.45 }}>{item.detail}</span>
                </span>
                <span style={{ color: '#64748b', fontSize: 20 }}>›</span>
              </button>
            ))}
          </div>
        </section>

        <section style={{ marginTop: 38, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))', gap: 14 }}>
          <div style={{ borderRadius: 22, padding: 22, border: '1px solid #334155', background: 'linear-gradient(135deg,#17243b,#111b2e)' }}>
            <div style={{ color: '#a5b4fc', fontSize: 10, fontWeight: 850, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12 }}>AI-powered business tools</div>
            <div style={{ fontSize: 23, fontWeight: 900, letterSpacing: -.7, lineHeight: 1.2, marginBottom: 10 }}>Turn ideas into useful tools.</div>
            <p style={{ color: '#a9b8ce', fontSize: 12, lineHeight: 1.65, marginBottom: 18 }}>Create a business chatbot and explore services designed to help you work smarter.</p>
            <button onClick={() => navigate('tools')} style={{ background: '#263d66', border: '1px solid #45689f', color: '#dbeafe', borderRadius: 11, padding: '10px 13px', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>Explore AI tools →</button>
          </div>
          <div style={{ borderRadius: 22, padding: 22, border: '1px solid #334155', background: 'linear-gradient(135deg,#102d32,#111b2e)' }}>
            <div style={{ color: '#6ee7b7', fontSize: 10, fontWeight: 850, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12 }}>Marketplace & opportunities</div>
            <div style={{ fontSize: 23, fontWeight: 900, letterSpacing: -.7, lineHeight: 1.2, marginBottom: 10 }}>Find your next opportunity.</div>
            <p style={{ color: '#a9b8ce', fontSize: 12, lineHeight: 1.65, marginBottom: 18 }}>Browse available digital products and discover work opportunities through DGS.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
              <button onClick={() => navigate('store')} style={{ background: '#145344', border: '1px solid #287a61', color: '#d1fae5', borderRadius: 11, padding: '10px 13px', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>Marketplace →</button>
              <button onClick={() => navigate('jobs')} style={{ background: '#ffffff0b', border: '1px solid #ffffff25', color: '#e2e8f0', borderRadius: 11, padding: '10px 13px', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>Find work →</button>
            </div>
          </div>
        </section>


        <section style={{ marginTop: 38 }}>
          <div style={{ display: 'flex', alignItems: 'end', justifyContent: 'space-between', gap: 12, marginBottom: 15 }}>
            <div>
              <div style={{ color: '#60a5fa', fontSize: 10, letterSpacing: 1.8, fontWeight: 850, textTransform: 'uppercase', marginBottom: 7 }}>From the DGS store</div>
              <h2 style={{ fontSize: 21, letterSpacing: -.5, fontWeight: 850 }}>Featured products</h2>
              <p style={{ color: '#94a3b8', fontSize: 12, marginTop: 5 }}>Live products and prices from the marketplace.</p>
            </div>
            <button onClick={() => navigate('store')} style={{ background: 'transparent', border: '1px solid #334155', color: '#bfdbfe', borderRadius: 10, padding: '9px 11px', fontSize: 11, fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }}>View store →</button>
          </div>
          {storeLoading ? (
            <div style={{ padding: 20, border: '1px solid #24334c', borderRadius: 16, color: '#94a3b8', fontSize: 12 }}>Loading current products…</div>
          ) : featuredProducts.length ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,220px),1fr))', gap: 11 }}>
              {featuredProducts.map(product => (
                <button key={product.id} onClick={() => navigate('store')} style={{ minWidth: 0, textAlign: 'left', borderRadius: 16, border: '1px solid #24334c', background: 'linear-gradient(145deg,#142238,#101a2c)', padding: 15, color: 'inherit', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center', marginBottom: 10 }}>
                    <span style={{ color: '#93c5fd', fontSize: 10, fontWeight: 800, textTransform: 'uppercase' }}>{product.kind || 'Digital product'}</span>
                    {product.owned && <span style={{ color: '#86efac', fontSize: 9, fontWeight: 800 }}>OWNED</span>}
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 850, lineHeight: 1.35, marginBottom: 7 }}>{product.title || 'DGS product'}</div>
                  {product.description && <p style={{ color: '#94a3b8', fontSize: 11, lineHeight: 1.5, minHeight: 32, marginBottom: 12 }}>{product.description}</p>}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, borderTop: '1px solid #26364e', paddingTop: 11 }}>
                    <span style={{ color: '#86efac', fontSize: 14, fontWeight: 900 }}>{formatKes(product.price_kes)}</span>
                    <span style={{ color: '#93c5fd', fontSize: 10, fontWeight: 800 }}>Explore →</span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div style={{ padding: 20, border: '1px solid #24334c', borderRadius: 16, background: '#101a2c' }}>
              <div style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 750 }}>{storeUnavailable ? 'Marketplace products are temporarily unavailable.' : 'The store is getting ready.'}</div>
              <p style={{ color: '#94a3b8', fontSize: 11, lineHeight: 1.55, margin: '6px 0 12px' }}>Visit the marketplace to check the latest listings and availability.</p>
              <button onClick={() => navigate('store')} style={{ background: '#1d4ed8', color: '#fff', border: 0, borderRadius: 9, padding: '9px 12px', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}>Open marketplace →</button>
            </div>
          )}
        </section>

        <section style={{ marginTop: 38, border: '1px solid #263b5d', borderRadius: 22, padding: 22, background: 'linear-gradient(135deg,#14243b,#101a2c)' }}>
          <div style={{ color: '#60a5fa', fontSize: 10, letterSpacing: 1.8, fontWeight: 850, textTransform: 'uppercase', marginBottom: 7 }}>Built around clarity</div>
          <h2 style={{ fontSize: 21, fontWeight: 850, marginBottom: 15 }}>A more connected way to grow</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,190px),1fr))', gap: 15 }}>
            <div>
              <div style={{ color: '#bfdbfe', fontSize: 13, fontWeight: 850, marginBottom: 5 }}>Email-verified accounts</div>
              <p style={{ color: '#94a3b8', fontSize: 11, lineHeight: 1.6 }}>New accounts use an email verification step before account access is activated.</p>
            </div>
            <div>
              <div style={{ color: '#bfdbfe', fontSize: 13, fontWeight: 850, marginBottom: 5 }}>Clear product pricing</div>
              <p style={{ color: '#94a3b8', fontSize: 11, lineHeight: 1.6 }}>Marketplace listings show product information and prices before you start checkout.</p>
            </div>
            <div>
              <div style={{ color: '#bfdbfe', fontSize: 13, fontWeight: 850, marginBottom: 5 }}>Business-configured AI</div>
              <p style={{ color: '#94a3b8', fontSize: 11, lineHeight: 1.6 }}>Business chatbot owners can provide their own products, services, FAQs and policies.</p>
            </div>
          </div>
          <p style={{ color: '#64748b', fontSize: 10, lineHeight: 1.5, marginTop: 15, borderTop: '1px solid #26364e', paddingTop: 12 }}>Always review the details shown in DGS before making a purchase or relying on business information.</p>
        </section>

        <section style={{ marginTop: 38, paddingBottom: 18 }}>
          <div style={{ color: '#60a5fa', fontSize: 10, letterSpacing: 1.8, fontWeight: 850, textTransform: 'uppercase', marginBottom: 7 }}>How DGS works</div>
          <h2 style={{ fontSize: 21, fontWeight: 850, marginBottom: 17 }}>One platform. Three ways to grow.</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,190px),1fr))', gap: 11 }}>
            {PILLARS.map(item => <div key={item.number} style={{ borderTop: '1px solid #334155', padding: '16px 4px 8px' }}>
              <div style={{ color: '#60a5fa', fontSize: 11, fontWeight: 900, marginBottom: 10 }}>{item.number}</div>
              <div style={{ fontSize: 16, fontWeight: 850, marginBottom: 6 }}>{item.title}</div>
              <p style={{ color: '#94a3b8', fontSize: 12, lineHeight: 1.6 }}>{item.text}</p>
            </div>)}
          </div>
        </section>

        <footer style={{ borderTop: '1px solid #1e2b40', padding: '20px 0 6px', color: '#64748b', fontSize: 11, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <span>Digital Growth Studio</span><span>Build. Grow. Earn.</span>
        </footer>
      </div>
    </main>
  )
}
