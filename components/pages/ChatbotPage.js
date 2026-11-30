'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'

const EMPTY = { business_name:'', description:'', products:'', hours:'', contact:'', language:'English', payment_url:'', plan:'starter' }
const PLANS = [
  { id:'starter', name:'Starter', price:'KSh 500 / month' },
  { id:'growth', name:'Growth', price:'KSh 1,500 / month' },
  { id:'pro', name:'Pro', price:'KSh 3,000 / month' },
]
const field = { width:'100%', background:'#0f172a', border:'1px solid #334155', borderRadius:10, padding:12, color:'#f1f5f9', fontSize:14, boxSizing:'border-box' }
const panel = { background:'linear-gradient(145deg,#14243b,#101b2e)', border:'1px solid #2a3d59', borderRadius:18, padding:18, marginBottom:16, boxShadow:'0 12px 30px rgba(2,8,23,.18)' }
const muted = { color:'#9fb0c8', fontSize:12, lineHeight:1.6 }

function rowsFromProducts(raw) {
  return String(raw || '').split('\n').map(x => x.trim()).filter(Boolean).map(line => {
    const stock = line.match(/\|\s*(?:Stock|Qty|Quantity)\s*:\s*(\d+)\s*$/i)
    const stockValue = stock ? stock[1] : 'Not tracked'
    const clean = stock ? line.slice(0, stock.index).trim() : line
    const split = clean.split(/\s*\|\s*Pickup(?: location)?\s*:\s*/i)
    const parts = split[0].match(/^(.*?)\s+(?:-|—|:)\s+(.+)$/)
    return [parts ? parts[1] : split[0], parts ? parts[2] : 'Not specified', split[1] || 'Not provided', stockValue]
  })
}

export default function ChatbotPage() {
  const { user, navigate } = useApp()
  const [form,setForm] = useState(EMPTY), [bot,setBot] = useState(null), [url,setUrl] = useState('')
  const [stats,setStats] = useState({total:0,today:0}), [analytics,setAnalytics] = useState({popular_products:[],top_enquiries:[],messages_analyzed:0}), [conversations,setConversations] = useState([]), [payments,setPayments] = useState([]), [orders,setOrders] = useState([])
  const [loading,setLoading] = useState(true), [saving,setSaving] = useState(false), [editing,setEditing] = useState(false)
  const [error,setError] = useState(''), [notice,setNotice] = useState(''), [copied,setCopied] = useState(false)
  const [plan,setPlan] = useState('starter'), [phone,setPhone] = useState(''), [paying,setPaying] = useState(false), [paymentMessage,setPaymentMessage] = useState('')

  const refresh = useCallback(async () => {
    if (!user) { setLoading(false); return }
    setLoading(true); setError('')
    try {
      const [mine,count] = await Promise.all([post('/chatbot/mine',{}),post('/chatbot/stats',{})])
      if (!mine.ok) throw new Error(mine.error || 'Could not load chatbot profile.')
      if (mine.exists && mine.chatbot) {
        const saved = mine.chatbot
        setBot(saved); setUrl(saved.chat_url || '')
        setForm({ business_name:saved.business_name||'', description:saved.description||'', products:saved.products||'', hours:saved.hours||'', contact:saved.contact||'', language:saved.language||'English', payment_url:saved.payment_url||'', plan:saved.plan||'starter' })
        setPlan(saved.plan || 'starter')
        const [messages,history,insights,orderData] = await Promise.all([post('/chatbot/conversations',{}),post('/chatbot/payments',{}),post('/chatbot/analytics',{}),post('/chatbot/orders',{})])
        if (messages.ok) setConversations(messages.conversations || [])
        if (history.ok) setPayments(history.payments || [])
        if (insights.ok) setAnalytics({popular_products:insights.popular_products||[],top_enquiries:insights.top_enquiries||[],messages_analyzed:insights.messages_analyzed||0})
        if (orderData.ok) setOrders(orderData.orders || [])
      } else { setBot(null); setUrl('') }
      if (count.ok) setStats({total:count.total||0,today:count.today||0})
    } catch (e) { setError(e.message || 'Unable to load chatbot dashboard.') }
    finally { setLoading(false) }
  },[user])
  useEffect(() => { refresh() },[refresh])

  function change(k,v) { setForm(old => ({...old,[k]:v})) }
  async function save(e) {
    if (e) e.preventDefault()
    setSaving(true); setError(''); setNotice('')
    const result = await post('/chatbot/register',form)
    setSaving(false)
    if (!result.ok) { setError(result.error || 'Could not save business details.'); return }
    setUrl(result.chat_url || url); setNotice('Business information saved. Your chatbot link remains the same.'); setEditing(false)
    await refresh()
  }
  async function subscribe(method) {
    if (!bot) { setPaymentMessage('Create your chatbot first. Setup and subscription payment are separate steps.'); return }
    if (method === 'mpesa' && !phone.trim()) { setPaymentMessage('Enter the M-Pesa phone number.'); return }
    setPaying(true); setPaymentMessage('')
    const result = method === 'mpesa' ? await post('/chatbot/subscribe',{plan,phone}) : await post('/chatbot/subscribe/card',{plan})
    setPaying(false)
    if (result.ok && method === 'card' && result.url) window.location.assign(result.url)
    else if (result.ok && result.checkout_id) setPaymentMessage('M-Pesa prompt sent. Approve it on your phone. The plan activates only after payment confirmation. Refresh this dashboard to see the updated status.')
    else setPaymentMessage(result.error || 'Could not start payment.')
  }
  async function updateOrder(orderId,status) {
    const result = await post('/chatbot/orders/status',{order_id:orderId,status})
    if (!result.ok) { setError(result.error || 'Could not update order status.'); return }
    setOrders(old => old.map(o => o.order_id === orderId ? {...o,status} : o))
    setNotice('Order ' + orderId + ' updated to ' + status + '.')
  }

  async function copy() {
    try { await navigator.clipboard.writeText(url); setCopied(true); setNotice('Chat link copied. Share it with customers.') }
    catch { setError('Copy was blocked. Select the link and copy it manually.') }
  }

  const active = Boolean(bot?.plan_expires && bot.plan_expires >= new Date().toISOString().slice(0,10))
  const expiry = bot?.plan_expires ? new Date(bot.plan_expires + 'T00:00:00').toLocaleDateString() : 'Not activated'
  const daysRemaining = bot?.plan_expires ? Math.ceil((new Date(bot.plan_expires + 'T23:59:59').getTime() - Date.now()) / 86400000) : null
  const products = useMemo(() => rowsFromProducts(form.products),[form.products])

  if (loading) return <main style={{minHeight:'100vh',background:'#0f172a',color:'#fff',display:'grid',placeItems:'center'}}>Loading chatbot…</main>
  if (!user) return <main style={{background:'#0f172a',color:'#fff',padding:24}}><h1>Business chatbot</h1><button onClick={()=>navigate('login')}>Sign in</button></main>

  const input = (key,label,placeholder,multiline=false) => <div style={{marginBottom:12}}><label style={{display:'block',fontSize:12,fontWeight:700,color:'#cbd5e1',marginBottom:6}}>{label}</label>{multiline ? <textarea style={{...field,minHeight:key==='products'?120:80}} value={form[key]} onChange={e=>change(key,e.target.value)} placeholder={placeholder} required={key==='products'}/> : <input style={field} type={key==='payment_url'?'url':'text'} value={form[key]} onChange={e=>change(key,e.target.value)} placeholder={placeholder} required={key==='business_name'||key==='contact'}/>}</div>

  return <main style={{minHeight:'100vh',background:'#0f172a',color:'#f1f5f9',paddingBottom:100}}>
    <header style={{padding:'28px 20px 30px',borderBottom:'1px solid #263b59',background:'radial-gradient(ellipse at 15% 0%,rgba(37,99,235,.28),transparent 45%),linear-gradient(120deg,#101c31,#172b49)'}}> 
      <button onClick={()=>navigate('tools')} style={{background:'none',border:0,color:'#93c5fd',padding:0,marginBottom:12}}>← Tools & Services</button>
      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:12}}><span style={{width:38,height:38,display:'grid',placeItems:'center',borderRadius:12,background:'linear-gradient(135deg,#3b82f6,#06b6d4)',fontSize:20}}>✦</span><span style={{fontSize:11,fontWeight:800,letterSpacing:1.5,color:'#93c5fd'}}>DIGITAL GROWTH STUDIO · BUSINESS AI</span></div><h1 style={{fontSize:28,fontWeight:900,letterSpacing:-.7,margin:0}}>{bot ? form.business_name + ' dashboard' : 'Set up your business chatbot'}</h1>
      <p style={{...muted,marginTop:8,maxWidth:650}}>{bot ? 'Your business command centre for customer conversations, sales orders, performance and subscription management.' : 'Create a dedicated AI sales assistant powered only by your business information, products and customer service rules.'}</p>
    </header>
    <div style={{padding:'22px 16px 40px',maxWidth:1040,margin:'0 auto'}}> 
      {error && <p role="alert" style={{background:'#450a0a',color:'#fecaca',padding:12,borderRadius:9}}>{error}</p>}
      {notice && <p role="status" style={{background:'#052e2b',color:'#99f6e4',padding:12,borderRadius:9}}>{notice}</p>}
      {!bot ? <form onSubmit={save}>
        <section style={panel}><h2>1. Business details</h2><p style={muted}>Your bot must only answer from the details you provide here.</p>
          {input('business_name','Business name *','Your business name')}
          {input('description','Business description','What does your business do? Add FAQs, delivery details, returns and policies here.',true)}
          {input('products','Products/services, prices and pickup points *','One per line: Product - KSh 500 | Pickup: Town, shop or landmark | Stock: 10',true)}
          <p style={{...muted,marginTop:-5,marginBottom:12}}>Add an exact collection point after | Pickup: and optional inventory after | Stock:. Example: Maize - KSh 50 | Pickup: Kutus market, stall 12 | Stock: 10. Stock is reduced when an order is confirmed; omit Stock if inventory is not tracked.</p>
          {input('hours','Working hours','Monday–Saturday, 8am–6pm')}
          {input('contact','WhatsApp contact','+254…')}
          {input('language','Assistant language','English, Kiswahili…')}
          {input('payment_url','Payment / ordering link','https://…')}
        </section>
        <section style={panel}><h2>2. Choose your subscription plan</h2><p style={muted}>You can subscribe after launching the chatbot.</p>
          {PLANS.map(p=><label key={p.id} style={{display:'flex',gap:10,alignItems:'center',padding:11,marginTop:8,background:'#0f172a',borderRadius:9}}><input type="radio" checked={plan===p.id} onChange={()=>{setPlan(p.id);setForm(old=>({...old,plan:p.id}))}}/><strong>{p.name} — {p.price}</strong></label>)}
        </section>
        <button disabled={saving} type="submit" style={{width:'100%',padding:15,border:0,borderRadius:10,background:'#2563eb',color:'#fff',fontWeight:800}}>{saving?'Launching…':'Launch my chatbot'}</button>
      </form> : <>
        <section style={panel}>
          <h2>Subscription status</h2><p style={{marginTop:8}}><strong style={{color:active?'#4ade80':'#fbbf24'}}>{active?'ACTIVE':bot.plan_expires?'EXPIRED':'NOT ACTIVATED'}</strong></p>
          <p style={muted}>Plan: {bot.plan || 'starter'} · Expiry: {expiry}</p>
          {active && daysRemaining !== null && daysRemaining <= 7 && <p role="status" style={{color:'#fbbf24',fontSize:12,marginTop:8}}>Renewal reminder: your plan expires in {Math.max(0,daysRemaining)} day(s). Renew now to avoid interruption.</p>}
          <p style={{...muted,marginTop:8}}>Renewal keeps your existing chatbot, business details and share link. You do not need to register again.</p>
          <div style={{marginTop:12}}><strong style={{fontSize:13}}>Choose a plan to activate or renew</strong>
            {PLANS.map(p=><label key={p.id} style={{display:'flex',gap:9,alignItems:'center',padding:10,marginTop:7,background:'#0f172a',borderRadius:9}}><input type="radio" checked={plan===p.id} onChange={()=>setPlan(p.id)}/>{p.name} — {p.price}</label>)}
            <input style={{...field,marginTop:10}} value={phone} onChange={e=>setPhone(e.target.value)} placeholder="M-Pesa phone number"/>
            <div style={{display:'flex',gap:8,marginTop:9}}><button disabled={paying} onClick={()=>subscribe('mpesa')} style={{flex:1,padding:12,border:0,borderRadius:9,background:'#15803d',color:'#fff',fontWeight:800}}>Renew with M-Pesa</button><button disabled={paying} onClick={()=>subscribe('card')} style={{flex:1,padding:12,border:0,borderRadius:9,background:'#1d4ed8',color:'#fff',fontWeight:800}}>Visa / Card</button></div>
            {paymentMessage && <p role="status" style={{...muted,marginTop:10,color:'#bfdbfe'}}>{paymentMessage}</p>}
          </div>
        </section>
        <section style={panel}><h2 style={{fontSize:17,margin:0}}>Your live customer channel</h2><input readOnly value={url} style={{...field,marginTop:10,fontSize:12}}/><div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:9}}>
          <button onClick={copy} style={{flex:1,padding:11,border:0,borderRadius:9,background:'#2563eb',color:'#fff'}}>{copied?'Copied':'Copy link'}</button>
          <a href={url} target="_blank" rel="noreferrer" style={{flex:1,textAlign:'center',padding:11,borderRadius:9,background:'#334155',color:'#fff',textDecoration:'none'}}>Test / open chat ↗</a>
          <a href={'https://wa.me/?text='+encodeURIComponent('Chat with '+form.business_name+': '+url)} target="_blank" rel="noreferrer" style={{flex:1,textAlign:'center',padding:11,borderRadius:9,background:'#166534',color:'#fff',textDecoration:'none'}}>Share on WhatsApp</a>
        </div></section>
        <section style={panel}><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap'}}><div><h2 style={{fontSize:17,margin:0}}>Business at a glance</h2><p style={muted}>Live activity recorded for this chatbot</p></div><span style={{fontSize:11,fontWeight:800,color:active?'#86efac':'#fcd34d',background:active?'rgba(22,163,74,.13)':'rgba(245,158,11,.12)',border:'1px solid '+(active?'rgba(74,222,128,.25)':'rgba(245,158,11,.25)'),padding:'6px 10px',borderRadius:20}}>● {active?'SUBSCRIPTION ACTIVE':'SUBSCRIPTION ACTION NEEDED'}</span></div><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:11,marginTop:15}}>{[{label:'Total messages',value:stats.total,icon:'✉'},{label:'Messages today',value:stats.today,icon:'◷'},{label:'Customer orders',value:orders.length,icon:'▤'},{label:'Enquiries analysed',value:analytics.messages_analyzed,icon:'⌁'}].map(x=><div key={x.label} style={{background:'linear-gradient(145deg,#0b1729,#14243a)',border:'1px solid #2a3d59',padding:16,borderRadius:14}}><div style={{display:'flex',justifyContent:'space-between',color:'#9fb0c8',fontSize:12}}>{x.label}<span style={{color:'#60a5fa',fontSize:17}}>{x.icon}</span></div><strong style={{display:'block',fontSize:29,letterSpacing:-1,marginTop:8}}>{x.value}</strong></div>)}</div></section>
        <section style={panel}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,flexWrap:'wrap'}}>
            <div><h2 style={{fontSize:17,margin:0}}>Order inbox</h2><p style={muted}>Confirmed customer orders. Please verify availability and payment before fulfilment.</p></div>
            <button onClick={refresh} style={{padding:'8px 12px',border:'1px solid #365174',borderRadius:9,background:'#1d3554',color:'#dbeafe'}}>Refresh orders</button>
          </div>
          {orders.length ? orders.map((o,i)=><article key={o.order_id||i} style={{marginTop:12,padding:15,border:'1px solid #304663',borderRadius:13,background:'#0d192b'}}>
            <div style={{display:'flex',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}>
              <div><strong style={{fontSize:14}}>{o.order_id}</strong><div style={muted}>{o.ts ? new Date(o.ts*1000).toLocaleString() : ''}</div></div>
              <select aria-label={'Update status for '+o.order_id} value={o.status||'New'} onChange={e=>updateOrder(o.order_id,e.target.value)} style={{background:'#172b45',color:'#fde68a',border:'1px solid #52647d',borderRadius:9,padding:'7px 9px',fontSize:11,fontWeight:800}}>
                {['New','Confirmed','Preparing','Ready for pickup','Dispatched','Delivered','Cancelled'].map(st=><option key={st} value={st}>{st}</option>)}
              </select>
            </div>
            <div style={{marginTop:10,fontSize:13}}>
              {(o.items||[]).map((item,j)=><div key={j} style={{display:'flex',justifyContent:'space-between',gap:12,padding:'7px 0',borderBottom:'1px solid #20334d'}}>
                <span>{item.name} × {item.quantity}{item.pickup ? ' · Pickup: '+item.pickup : ''}</span>
                <strong>{item.currency==='USD' ? '$' : 'KSh '}{(Number(item.unit_price||0)*Number(item.quantity||0)).toLocaleString(undefined,{maximumFractionDigits:2})}</strong>
              </div>)}
            </div>
            <div style={{display:'flex',justifyContent:'space-between',marginTop:12,fontSize:14}}><span style={muted}>Order total</span><strong>{o.currency==='USD' ? '$' : 'KSh '}{Number(o.total||0).toLocaleString(undefined,{maximumFractionDigits:2})}</strong></div>
          </article>) : <div style={{padding:22,textAlign:'center',border:'1px dashed #365174',borderRadius:13,marginTop:12}}><div style={{fontSize:25,marginBottom:5}}>▤</div><strong>No confirmed orders yet</strong><p style={muted}>Customer-confirmed orders will appear here with quantities and totals.</p></div>}
        </section>
        <section style={panel}><h2 style={{fontSize:17,margin:0}}>Business insights</h2><p style={muted}>Based on the messages received by this chatbot only ({analytics.messages_analyzed} messages analysed).</p>
          <h3 style={{fontSize:14,marginTop:14}}>Most enquired-about products</h3>
          {analytics.popular_products.length ? analytics.popular_products.map((item,i)=><div key={item.product} style={{display:'flex',justifyContent:'space-between',gap:10,borderTop:'1px solid #334155',padding:'9px 0',fontSize:13}}><span>{item.product}</span><strong>{item.enquiries} enquiries</strong></div>) : <p style={muted}>Product interest will appear as customers ask about your products.</p>}
          <h3 style={{fontSize:14,marginTop:14}}>Common enquiry topics</h3>
          {analytics.top_enquiries.length ? analytics.top_enquiries.slice(0,8).map((item,i)=><div key={item.topic} style={{display:'flex',justifyContent:'space-between',gap:10,borderTop:'1px solid #334155',padding:'8px 0',fontSize:13}}><span>{item.topic}</span><strong>{item.mentions}</strong></div>) : <p style={muted}>More customer messages are needed to identify common topics.</p>}
        </section>
        <section style={panel}><h2 style={{fontSize:17,margin:0}}>Products and services</h2><table style={{width:'100%',marginTop:9,borderCollapse:'collapse',fontSize:13}}><thead><tr><th style={{textAlign:'left',padding:8}}>Product / service</th><th style={{textAlign:'left',padding:8}}>Price</th><th style={{textAlign:'left',padding:8}}>Pickup location</th><th style={{textAlign:'left',padding:8}}>Stock</th></tr></thead><tbody>{products.map((r,i)=><tr key={i}><td style={{padding:8,borderTop:'1px solid #334155'}}>{r[0]}</td><td style={{padding:8,borderTop:'1px solid #334155'}}>{r[1]}</td><td style={{padding:8,borderTop:'1px solid #334155'}}>{r[2]}</td><td style={{padding:8,borderTop:'1px solid #334155'}}>{r[3]}</td></tr>)}</tbody></table></section>
        <section style={panel}><h2 style={{fontSize:17,margin:0}}>Recent customer conversations</h2><button onClick={refresh} style={{marginTop:8,padding:8,background:'#334155',color:'#fff',border:0,borderRadius:8}}>Refresh</button>
          {conversations.length ? conversations.map((c,i)=><div key={c.id||i} style={{borderTop:'1px solid #334155',padding:'10px 0',fontSize:13}}><small style={muted}>{c.ts?new Date(c.ts*1000).toLocaleString():''}</small><p><b>Customer:</b> {c.message}</p><p style={{color:'#cbd5e1'}}><b>Assistant:</b> {c.reply}</p></div>) : <p style={muted}>No enquiries yet. Test your chat using the link above.</p>}
        </section>
        <section style={panel}><h2>Business settings</h2>{!editing ? <button onClick={()=>setEditing(true)} style={{marginTop:10,padding:11,border:0,borderRadius:9,background:'#334155',color:'#fff'}}>Edit business information</button> : <form onSubmit={save}>
          {input('business_name','Business name','')}{input('description','Description, FAQs and policies','',true)}{input('products','Products, prices and pickup points','One per line: Product - KSh 500 | Pickup: Town, shop or landmark | Stock: 10',true)}<p style={{...muted,marginTop:-5,marginBottom:12}}>Add | Pickup: for the exact collection point and optional | Stock: 10 to track available units. Confirmed orders reduce tracked stock automatically.</p>{input('hours','Working hours','')}{input('contact','WhatsApp contact','')}{input('language','Language','')}{input('payment_url','Payment / order link','')}
          <div style={{display:'flex',gap:8}}><button type="submit" disabled={saving} style={{padding:11,background:'#2563eb',color:'#fff',border:0,borderRadius:8}}>Save changes</button><button type="button" onClick={()=>setEditing(false)} style={{padding:11,background:'#334155',color:'#fff',border:0,borderRadius:8}}>Cancel</button></div>
        </form>}</section>
        <section style={panel}><h2>Subscription payment history</h2>{payments.length?payments.map((p,i)=><p key={p.checkout_id||i} style={{borderTop:'1px solid #334155',padding:'9px 0',fontSize:12}}>{String(p.skill||'Chatbot payment').replace('chatbot_','Chatbot ')} · KSh {Number(p.amount||0).toLocaleString()} · {p.status}</p>):<p style={muted}>No chatbot payments found.</p>}</section>
      </>}
    </div>
  </main>
}
:'KSh '}{(Number(item.unit_price||0)*Number(item.quantity||0)).toLocaleString(undefined,{maximumFractionDigits:2})}</strong></div>)}</div><div style={{display:'flex',justifyContent:'space-between',marginTop:12,fontSize:14}}><span style={muted}>Order total · {o.country==='INTL'?'USD':'KES'}</span><strong>{o.currency==='USD'?'
        <section style={panel}><h2>Business insights</h2><p style={muted}>Based on the messages received by this chatbot only ({analytics.messages_analyzed} messages analysed).</p>
          <h3 style={{fontSize:14,marginTop:14}}>Most enquired-about products</h3>
          {analytics.popular_products.length ? analytics.popular_products.map((item,i)=><div key={item.product} style={{display:'flex',justifyContent:'space-between',gap:10,borderTop:'1px solid #334155',padding:'9px 0',fontSize:13}}><span>{item.product}</span><strong>{item.enquiries} enquiries</strong></div>) : <p style={muted}>Product interest will appear as customers ask about your products.</p>}
          <h3 style={{fontSize:14,marginTop:14}}>Common enquiry topics</h3>
          {analytics.top_enquiries.length ? analytics.top_enquiries.slice(0,8).map((item,i)=><div key={item.topic} style={{display:'flex',justifyContent:'space-between',gap:10,borderTop:'1px solid #334155',padding:'8px 0',fontSize:13}}><span>{item.topic}</span><strong>{item.mentions}</strong></div>) : <p style={muted}>More customer messages are needed to identify common topics.</p>}
        </section>
        <section style={panel}><h2>Products and services</h2><table style={{width:'100%',marginTop:9,borderCollapse:'collapse',fontSize:13}}><thead><tr><th style={{textAlign:'left',padding:8}}>Product / service</th><th style={{textAlign:'left',padding:8}}>Price</th><th style={{textAlign:'left',padding:8}}>Pickup location</th></tr></thead><tbody>{products.map((r,i)=><tr key={i}><td style={{padding:8,borderTop:'1px solid #334155'}}>{r[0]}</td><td style={{padding:8,borderTop:'1px solid #334155'}}>{r[1]}</td><td style={{padding:8,borderTop:'1px solid #334155'}}>{r[2]}</td></tr>)}</tbody></table></section>
        <section style={panel}><h2>Recent customer enquiries</h2><button onClick={refresh} style={{marginTop:8,padding:8,background:'#334155',color:'#fff',border:0,borderRadius:8}}>Refresh</button>
          {conversations.length ? conversations.map((c,i)=><div key={c.id||i} style={{borderTop:'1px solid #334155',padding:'10px 0',fontSize:13}}><small style={muted}>{c.ts?new Date(c.ts*1000).toLocaleString():''}</small><p><b>Customer:</b> {c.message}</p><p style={{color:'#cbd5e1'}}><b>Assistant:</b> {c.reply}</p></div>) : <p style={muted}>No enquiries yet. Test your chat using the link above.</p>}
        </section>
        <section style={panel}><h2>Business settings</h2>{!editing ? <button onClick={()=>setEditing(true)} style={{marginTop:10,padding:11,border:0,borderRadius:9,background:'#334155',color:'#fff'}}>Edit business information</button> : <form onSubmit={save}>
          {input('business_name','Business name','')}{input('description','Description','',true)}{input('products','Products, prices and pickup points','One per line: Product - KSh 500 | Pickup: Town, shop or landmark | Stock: 10',true)}<p style={{...muted,marginTop:-5,marginBottom:12}}>For each item, add | Pickup: followed by the exact town, shop or landmark where customers collect it.</p>{input('hours','Working hours','')}{input('contact','WhatsApp contact','')}{input('language','Language','')}{input('payment_url','Payment / order link','')}
          <div style={{display:'flex',gap:8}}><button type="submit" disabled={saving} style={{padding:11,background:'#2563eb',color:'#fff',border:0,borderRadius:8}}>Save changes</button><button type="button" onClick={()=>setEditing(false)} style={{padding:11,background:'#334155',color:'#fff',border:0,borderRadius:8}}>Cancel</button></div>
        </form>}</section>
        <section style={panel}><h2>Subscription payment history</h2>{payments.length?payments.map((p,i)=><p key={p.checkout_id||i} style={{borderTop:'1px solid #334155',padding:'9px 0',fontSize:12}}>{String(p.skill||'Chatbot payment').replace('chatbot_','Chatbot ')} · KSh {Number(p.amount||0).toLocaleString()} · {p.status}</p>):<p style={muted}>No chatbot payments found.</p>}</section>
      </>}
    </div>
  </main>
}
:'KSh '}{Number(o.total||0).toLocaleString(undefined,{maximumFractionDigits:2})}</strong></div></article>):<div style={{padding:22,textAlign:'center',border:'1px dashed #365174',borderRadius:13,marginTop:12}}><div style={{fontSize:25,marginBottom:5}}>▤</div><strong>No confirmed orders yet</strong><p style={muted}>When a customer confirms an order in chat, it will appear here with item quantities and totals.</p></div>}</section>
        <section style={panel}><h2>Business insights</h2><p style={muted}>Based on the messages received by this chatbot only ({analytics.messages_analyzed} messages analysed).</p>
          <h3 style={{fontSize:14,marginTop:14}}>Most enquired-about products</h3>
          {analytics.popular_products.length ? analytics.popular_products.map((item,i)=><div key={item.product} style={{display:'flex',justifyContent:'space-between',gap:10,borderTop:'1px solid #334155',padding:'9px 0',fontSize:13}}><span>{item.product}</span><strong>{item.enquiries} enquiries</strong></div>) : <p style={muted}>Product interest will appear as customers ask about your products.</p>}
          <h3 style={{fontSize:14,marginTop:14}}>Common enquiry topics</h3>
          {analytics.top_enquiries.length ? analytics.top_enquiries.slice(0,8).map((item,i)=><div key={item.topic} style={{display:'flex',justifyContent:'space-between',gap:10,borderTop:'1px solid #334155',padding:'8px 0',fontSize:13}}><span>{item.topic}</span><strong>{item.mentions}</strong></div>) : <p style={muted}>More customer messages are needed to identify common topics.</p>}
        </section>
        <section style={panel}><h2>Products and services</h2><table style={{width:'100%',marginTop:9,borderCollapse:'collapse',fontSize:13}}><thead><tr><th style={{textAlign:'left',padding:8}}>Product / service</th><th style={{textAlign:'left',padding:8}}>Price</th><th style={{textAlign:'left',padding:8}}>Pickup location</th></tr></thead><tbody>{products.map((r,i)=><tr key={i}><td style={{padding:8,borderTop:'1px solid #334155'}}>{r[0]}</td><td style={{padding:8,borderTop:'1px solid #334155'}}>{r[1]}</td><td style={{padding:8,borderTop:'1px solid #334155'}}>{r[2]}</td></tr>)}</tbody></table></section>
        <section style={panel}><h2>Recent customer enquiries</h2><button onClick={refresh} style={{marginTop:8,padding:8,background:'#334155',color:'#fff',border:0,borderRadius:8}}>Refresh</button>
          {conversations.length ? conversations.map((c,i)=><div key={c.id||i} style={{borderTop:'1px solid #334155',padding:'10px 0',fontSize:13}}><small style={muted}>{c.ts?new Date(c.ts*1000).toLocaleString():''}</small><p><b>Customer:</b> {c.message}</p><p style={{color:'#cbd5e1'}}><b>Assistant:</b> {c.reply}</p></div>) : <p style={muted}>No enquiries yet. Test your chat using the link above.</p>}
        </section>
        <section style={panel}><h2>Business settings</h2>{!editing ? <button onClick={()=>setEditing(true)} style={{marginTop:10,padding:11,border:0,borderRadius:9,background:'#334155',color:'#fff'}}>Edit business information</button> : <form onSubmit={save}>
          {input('business_name','Business name','')}{input('description','Description','',true)}{input('products','Products, prices and pickup points','One per line: Product - KSh 500 | Pickup: Town, shop or landmark | Stock: 10',true)}<p style={{...muted,marginTop:-5,marginBottom:12}}>For each item, add | Pickup: followed by the exact town, shop or landmark where customers collect it.</p>{input('hours','Working hours','')}{input('contact','WhatsApp contact','')}{input('language','Language','')}{input('payment_url','Payment / order link','')}
          <div style={{display:'flex',gap:8}}><button type="submit" disabled={saving} style={{padding:11,background:'#2563eb',color:'#fff',border:0,borderRadius:8}}>Save changes</button><button type="button" onClick={()=>setEditing(false)} style={{padding:11,background:'#334155',color:'#fff',border:0,borderRadius:8}}>Cancel</button></div>
        </form>}</section>
        <section style={panel}><h2>Subscription payment history</h2>{payments.length?payments.map((p,i)=><p key={p.checkout_id||i} style={{borderTop:'1px solid #334155',padding:'9px 0',fontSize:12}}>{String(p.skill||'Chatbot payment').replace('chatbot_','Chatbot ')} · KSh {Number(p.amount||0).toLocaleString()} · {p.status}</p>):<p style={muted}>No chatbot payments found.</p>}</section>
      </>}
    </div>
  </main>
}
