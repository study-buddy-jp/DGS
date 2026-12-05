'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'
import { formatKes } from '../../lib/currency'

const panel = { background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 14 }
const muted = { color: '#94a3b8', fontSize: 12 }

export default function AdminPage() {
  const { user, navigate } = useApp()
  const [stats, setStats] = useState(null)
  const [earnings, setEarnings] = useState(null)
  const [chatbotAdmin, setChatbotAdmin] = useState(null)
  const [communityReports, setCommunityReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [moderationFilter, setModerationFilter] = useState('open')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [s, e, cb, reports] = await Promise.all([
        post('/admin/stats', {}),
        post('/admin/earnings/summary', {}),
        post('/admin/chatbots', {}),
        post('/community/chat/reports', {}),
      ])
      if (!s.ok) throw new Error(s.error || 'Could not load admin transactions.')
      if (!e.ok) throw new Error(e.error || 'Could not load referral and seller earnings.')
      setStats(s)
      setEarnings(e)
      if (cb.ok) setChatbotAdmin(cb)
      if (reports.ok) setCommunityReports(reports.reports || [])
    } catch (err) {
      setError(err.message || 'Unable to load admin data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (user?.is_admin) refresh()
    else setLoading(false)
  }, [user, refresh])

  const transactions = useMemo(() => {
    const rows = stats?.recent || []
    return rows.filter(row => {
      const statusOk = filter === 'all' || row.status === filter
      const needle = search.trim().toLowerCase()
      const searchOk = !needle || [row.email, row.phone, row.skill, row.checkout_id].some(v => String(v || '').toLowerCase().includes(needle))
      return statusOk && searchOk
    })
  }, [stats, filter, search])

  if (!user) return <div style={{ minHeight: '100vh', background: '#0f172a', color: '#f1f5f9', padding: 24 }}>Please sign in to access the admin panel.</div>
  if (!user.is_admin) return <div style={{ minHeight: '100vh', background: '#0f172a', color: '#f1f5f9', padding: 24 }}>You do not have permission to access this page.</div>

  const statCards = [
    ['Total revenue', formatKes(stats?.revenue_total), 'Successful payments'],
    ['Today', formatKes(stats?.revenue_today), 'Successful payments'],
    ['Last 7 days', formatKes(stats?.revenue_7d), 'Successful payments'],
    ['Last 30 days', formatKes(stats?.revenue_30d), 'Successful payments'],
    ['Successful transactions', Number(stats?.sales || 0).toLocaleString(), 'All recorded payments'],
    ['Pending transactions', Number(stats?.pending || 0).toLocaleString(), 'Awaiting confirmation'],
    ['Failed transactions', Number(stats?.failed || 0).toLocaleString(), 'Unsuccessful payments'],
    ['Members', Number(stats?.students || 0).toLocaleString(), 'Registered accounts'],
  ]

  const sales = earnings?.sales || []
  const promoters = sales.filter(s => s.promoter_email)
  const promoterTotal = promoters.reduce((sum, s) => sum + Number(s.promoter_cut || 0), 0)
  const platformTotal = Number(earnings?.total_platform || 0)

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', color: '#f1f5f9', paddingBottom: 100 }}>
      <header style={{ padding: '22px 18px 16px', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <button onClick={() => navigate('account')} style={{ background: 'none', border: 0, color: '#94a3b8', padding: 0, marginBottom: 8, cursor: 'pointer' }}>← Account</button>
          <h1 style={{ fontSize: 22, fontWeight: 900, margin: 0 }}>Admin dashboard</h1>
          <p style={{ ...muted, marginTop: 5 }}>Complete payment history and recorded sales</p>
        </div>
        <button onClick={refresh} disabled={loading} style={{ background: '#2563eb', color: '#fff', border: 0, borderRadius: 10, padding: '10px 14px', fontWeight: 700, cursor: 'pointer' }}>{loading ? 'Loading…' : 'Refresh'}</button>
      </header>

      {error && <div style={{ margin: 16, padding: 14, borderRadius: 10, background: '#451a03', color: '#fdba74' }}>{error}</div>}
      {loading && !stats ? <div style={{ padding: 32, textAlign: 'center', ...muted }}>Loading admin records…</div> : stats && <>
        <section style={{ padding: 16 }}>
          <h2 style={{ fontSize: 15, margin: '0 0 12px' }}>Payment overview</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(145px,1fr))', gap: 10 }}>
            {statCards.map(([label, value, note]) => <div key={label} style={panel}>
              <div style={{ fontSize: 19, fontWeight: 900, color: '#60a5fa' }}>{value}</div>
              <div style={{ fontSize: 12, fontWeight: 700, marginTop: 5 }}>{label}</div>
              <div style={{ ...muted, marginTop: 3 }}>{note}</div>
            </div>)}
          </div>
        </section>

        <section style={{ padding: '0 16px 16px' }}>
          <h2 style={{ fontSize: 15, margin: '0 0 12px' }}>Chatbot subscriptions</h2>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))',gap:10,marginBottom:10 }}>
            {[['Chatbots',chatbotAdmin?.chatbot_count||0],['Active',chatbotAdmin?.active_count||0],['Expired',chatbotAdmin?.expired_count||0],['Pending payments',chatbotAdmin?.pending_count||0],['Paid chatbot revenue',formatKes(chatbotAdmin?.paid_total||0)]].map(([label,value])=><div key={label} style={panel}><div style={{fontSize:18,fontWeight:900}}>{value}</div><div style={muted}>{label}</div></div>)}
          </div>
          <h3 style={{fontSize:13,margin:'12px 0 8px'}}>Business bots</h3>
          {(chatbotAdmin?.chatbots||[]).length ? chatbotAdmin.chatbots.map((bot,i)=><div key={bot.slug||i} style={{...panel,marginBottom:8}}>
            <div style={{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}><strong>{bot.business_name||'Business chatbot'}</strong><span style={{fontSize:11,color:bot.subscription_status==='active'?'#4ade80':bot.subscription_status==='expired'?'#f87171':'#fbbf24'}}>{bot.subscription_status}</span></div>
            <div style={{...muted,marginTop:4}}>{bot.email} · {bot.plan||'starter'} · Expires: {bot.plan_expires||'Not activated'}</div>
            <a href={bot.chat_url} target="_blank" rel="noreferrer" style={{color:'#93c5fd',fontSize:12}}>Open chatbot ↗</a>
          </div>) : <div style={{...panel,...muted}}>No business chatbots registered yet.</div>}
          <h3 style={{fontSize:13,margin:'12px 0 8px'}}>Chatbot subscription payments</h3>
          {(chatbotAdmin?.payments||[]).length ? chatbotAdmin.payments.map((p,i)=><div key={p.checkout_id||i} style={{...panel,marginBottom:7,display:'flex',justifyContent:'space-between',gap:10}}>
            <div style={{minWidth:0}}><strong style={{fontSize:12}}>{p.skill.replace('chatbot_','Chatbot ')}</strong><div style={muted}>{p.email} · {p.checkout_id}</div><div style={muted}>{p.created_ts?new Date(p.created_ts*1000).toLocaleString():''}</div></div>
            <div style={{textAlign:'right',whiteSpace:'nowrap'}}><strong>{formatKes(p.amount)}</strong><div style={{...muted,color:p.status==='paid'?'#4ade80':p.status==='failed'?'#f87171':'#fbbf24'}}>{p.status}</div></div>
          </div>) : <div style={{...panel,...muted}}>No chatbot subscription payments recorded yet.</div>}
        </section>

        <section style={{ padding: '0 16px 16px' }}>
          <h2 style={{ fontSize: 15, margin: '0 0 12px' }}>All transactions</h2>
          <div style={{ ...panel, marginBottom: 10 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search email, phone, product or checkout ID" style={{ flex: '1 1 240px', minWidth: 0, background: '#0f172a', border: '1px solid #475569', borderRadius: 9, padding: 10, color: '#f1f5f9' }} />
              <select value={filter} onChange={e => setFilter(e.target.value)} style={{ background: '#0f172a', color: '#f1f5f9', border: '1px solid #475569', borderRadius: 9, padding: 10 }}>
                <option value="all">All statuses</option><option value="paid">Successful</option><option value="pending">Pending</option><option value="failed">Failed</option>
              </select>
            </div>
            <p style={{ ...muted, margin: '10px 0 0' }}>Showing {transactions.length.toLocaleString()} of {(stats.recent || []).length.toLocaleString()} recorded transactions. No 30-entry cutoff.</p>
          </div>
          {transactions.length === 0 ? <div style={{ ...panel, ...muted, textAlign: 'center' }}>No transactions match this search.</div> : transactions.map((tx, i) => <div key={tx.checkout_id || i} style={{ ...panel, marginBottom: 8, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 12 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 750, fontSize: 13, overflowWrap: 'anywhere' }}>{tx.skill || 'Payment'}</div>
              <div style={{ ...muted, marginTop: 4 }}>{tx.email || 'Unknown account'} · {tx.phone || 'No phone'}</div>
              <div style={{ ...muted, marginTop: 3 }}>{tx.when ? new Date(tx.when * 1000).toLocaleString() : ''}</div>
              <div style={{ ...muted, marginTop: 3 }}>Ref: {tx.checkout_id || '—'}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 900, whiteSpace: 'nowrap' }}>{formatKes(tx.amount)}</div>
              <div style={{ fontSize: 11, marginTop: 5, color: tx.status === 'paid' ? '#4ade80' : tx.status === 'failed' ? '#f87171' : '#fbbf24' }}>{tx.status}</div>
            </div>
          </div>)}
        </section>

        <section style={{ padding: '0 16px 20px' }}>
          <h2 style={{ fontSize: 15, margin: '0 0 12px' }}>Marketplace and promoter earnings</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(145px,1fr))', gap: 10, marginBottom: 10 }}>
            <div style={panel}><div style={{ fontSize: 19, fontWeight: 900 }}>{formatKes(platformTotal)}</div><div style={muted}>Platform share</div></div>
            <div style={panel}><div style={{ fontSize: 19, fontWeight: 900 }}>{formatKes(promoterTotal)}</div><div style={muted}>Promoter commissions recorded</div></div>
          </div>
          {promoters.length === 0 ? <div style={{ ...panel, ...muted }}>No promoter sales have been recorded yet.</div> : promoters.map((sale, i) => <div key={sale.id || i} style={{ ...panel, marginBottom: 8, display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <div><div style={{ fontWeight: 700, fontSize: 13 }}>{sale.product_title || sale.sale_type || 'Marketplace sale'}</div><div style={muted}>{sale.promoter_email || 'Promoter'} · {sale.status || 'pending'}</div></div>
            <div style={{ fontWeight: 900, whiteSpace: 'nowrap' }}>{formatKes(sale.promoter_cut || 0)}</div>
          </div>)}
        </section>

        <section style={{ padding: '0 16px 20px' }}>
          <h2 style={{ fontSize: 15, margin: '0 0 12px' }}>Community moderation</h2>
          <div style={{ ...panel, marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <span style={muted}>{communityReports.filter(report => report.status === 'open').length} open reports · {communityReports.length} loaded</span>
            <select value={moderationFilter} onChange={e => setModerationFilter(e.target.value)} style={{ background: '#0f172a', color: '#f1f5f9', border: '1px solid #475569', borderRadius: 9, padding: 9 }}>
              <option value="open">Open reports</option><option value="resolved">Resolved</option><option value="dismissed">Dismissed</option><option value="all">All reports</option>
            </select>
          </div>
          {communityReports.filter(report => moderationFilter === 'all' || report.status === moderationFilter).length === 0 ? <div style={{ ...panel, ...muted }}>No reports in this view.</div> : communityReports.filter(report => moderationFilter === 'all' || report.status === moderationFilter).map((report, i) => <div key={report.report_id || i} style={{ ...panel, marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}><strong style={{ fontSize: 12 }}>{report.report_type || 'Community'} report</strong><span style={{ ...muted }}>{report.created_ts ? new Date(report.created_ts * 1000).toLocaleString() : ''} · {report.status || 'open'}</span></div>
            <div style={{ ...muted, marginTop: 5 }}>Reported by: {report.reporter_name || 'Community member'} ({report.reporter_email || 'Unknown account'})</div>
            <div style={{ ...muted, marginTop: 4 }}>Target: {report.target_name ? report.target_name + (report.target_username ? ' · @' + report.target_username : '') : report.target_email || report.group_name || report.group_id || report.message_id || 'Not specified'}</div>
            {report.group_name && <div style={{ ...muted, marginTop: 4 }}>Group: {report.group_name}</div>}
            <p style={{ fontSize: 12, lineHeight: 1.5, margin: '8px 0' }}>{report.reason}</p>
            {report.status === 'open' && <div style={{ display: 'flex', gap: 7 }}><button onClick={async () => { const result = await post('/community/chat/reports/resolve', { report_id: report.report_id, decision: 'resolved' }); if (result.ok) setCommunityReports(current => current.map(item => item.report_id === report.report_id ? { ...item, status: 'resolved' } : item)); else setError(result.error || 'Could not resolve report.'); }} style={{ background: '#166534', color: '#dcfce7', border: 0, borderRadius: 8, padding: '7px 10px', fontWeight: 700, cursor: 'pointer' }}>Resolve</button><button onClick={async () => { const result = await post('/community/chat/reports/resolve', { report_id: report.report_id, decision: 'dismissed' }); if (result.ok) setCommunityReports(current => current.map(item => item.report_id === report.report_id ? { ...item, status: 'dismissed' } : item)); else setError(result.error || 'Could not dismiss report.'); }} style={{ background: '#334155', color: '#e2e8f0', border: 0, borderRadius: 8, padding: '7px 10px', fontWeight: 700, cursor: 'pointer' }}>Dismiss</button></div>}
          </div>)}
        </section>
      </>}
    </div>
  )
}
