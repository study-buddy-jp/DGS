'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'

const EMPTY = { business_name:'', description:'', faqs:'', policies:'', products:'', hours:'', contact:'', language:'English', payment_url:'', plan:'starter' }
const PLANS = [{id:'starter',name:'Starter',price:'KSh 500 / month'},{id:'growth',name:'Growth',price:'KSh 1,500 / month'},{id:'pro',name:'Pro',price:'KSh 3,000 / month'}]
function decodeBusinessInfo(raw) {
  const value=String(raw||'')
  const marker=/--- DGS (DESCRIPTION|FAQS|POLICIES) ---\\n/g
  const matches=[...value.matchAll(marker)]
  if(!matches.length)return {description:value,faqs:'',policies:''}
  const result={description:'',faqs:'',policies:''}
  matches.forEach((match,index)=>{
    const start=match.index+match[0].length
    const end=index+1<matches.length?matches[index+1].index:value.length
    const key=match[1].toLowerCase()==='faqs'?'faqs':match[1].toLowerCase()
    result[key]=value.slice(start,end).trim()
  })
  return result
}
function encodeBusinessInfo(form) {
  return [
    '--- DGS DESCRIPTION ---\\n'+String(form.description||'').trim(),
    '--- DGS FAQS ---\\n'+String(form.faqs||'').trim(),
    '--- DGS POLICIES ---\\n'+String(form.policies||'').trim(),
  ].join('\\n\\n')
}

const field = {width:'100%',background:'#0f172a',border:'1px solid #334155',borderRadius:10,padding:12,color:'#f1f5f9',fontSize:14,boxSizing:'border-box'}
const panel = {background:'linear-gradient(145deg,#14243b,#101b2e)',border:'1px solid #2a3d59',borderRadius:16,padding:17,marginBottom:14}
const muted = {color:'#9fb0c8',fontSize:12,lineHeight:1.6}
const money = n => Number(n||0).toLocaleString(undefined,{maximumFractionDigits:2})

function catalogueRows(raw) {
  return String(raw||'').split('\n').filter(Boolean).map(line => {
    const clean=line.replace(/\s*\|\s*(?:Stock|Qty|Quantity)\s*:\s*\d+\s*$/i,'')
    const pickup=clean.match(/\|\s*Pickup(?: location)?\s*:\s*(.*)$/i)
    const main=clean.split(/\|\s*Pickup(?: location)?\s*:/i)[0]
    const p=main.match(/^(.*?)\s+(?:-|—|:)\s+(.+)$/)
    return {name:(p?p[1]:main).trim(),price:(p?p[2]:'Not specified').trim(),pickup:pickup?pickup[1].trim():'—'}
  })
}

export default function ChatbotPage({ mode='builder' }) {
  const {user,navigate}=useApp()
  const [view,setView]=useState(mode==='my-bots'?'list':'builder')
  const [builderFromBots,setBuilderFromBots]=useState(mode==='my-bots')
  const [bots,setBots]=useState([])
  const [bot,setBot]=useState(null)
  const [form,setForm]=useState({...EMPTY})
  const [stats,setStats]=useState({total:0,today:0})
  const [analytics,setAnalytics]=useState({popular_products:[],top_enquiries:[],messages_analyzed:0})
  const [orders,setOrders]=useState([])
  const [conversations,setConversations]=useState([])
  const [payments,setPayments]=useState([])
  const [plan,setPlan]=useState('starter')
  const [phone,setPhone]=useState('')
  const [editing,setEditing]=useState(false)
  const [loading,setLoading]=useState(true)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [notice,setNotice]=useState('')
  const [paymentMessage,setPaymentMessage]=useState('')
  const products=useMemo(()=>catalogueRows(form.products),[form.products])

  const loadBots=useCallback(async()=>{
    if(!user){setLoading(false);return}
    setLoading(true);setError('')
    const result=await post('/chatbot/mine',{})
    if(!result.ok){setError(result.error||'Could not load your bots.');setLoading(false);return}
    const all=result.chatbots||(result.chatbot?[result.chatbot]:[])
    setBots(all);setLoading(false)
    return all
  },[user])

  const loadWorkspace=useCallback(async selected=>{
    if(!selected)return
    setLoading(true);setError('')
    setBot(selected)
    const businessInfo=decodeBusinessInfo(selected.description);setForm({business_name:selected.business_name||'',...businessInfo,products:selected.products||'',hours:selected.hours||'',contact:selected.contact||'',language:selected.language||'English',payment_url:selected.payment_url||'',plan:selected.plan||'starter'})
    setPlan(selected.plan||'starter')
    const scoped={slug:selected.slug}
    const [count,insights,ordersData,convos,payHistory]=await Promise.all([
      post('/chatbot/stats',scoped),post('/chatbot/analytics',scoped),
      post('/chatbot/orders',scoped),post('/chatbot/conversations',scoped),post('/chatbot/payments',scoped)
    ])
    if(count.ok)setStats({total:count.total||0,today:count.today||0})
    if(insights.ok)setAnalytics({popular_products:insights.popular_products||[],top_enquiries:insights.top_enquiries||[],messages_analyzed:insights.messages_analyzed||0})
    if(ordersData.ok)setOrders(ordersData.orders||[])
    if(convos.ok)setConversations(convos.conversations||[])
    if(payHistory.ok)setPayments(payHistory.payments||[])
    setLoading(false)
  },[])

  useEffect(()=>{
    if(!user){setLoading(false);return}
    if(mode==='my-bots'){
      loadBots().then(all=>{
        const wanted=typeof window!=='undefined'?new URLSearchParams(window.location.search).get('bot'):''
        const selected=(all||[]).find(x=>x.slug===wanted)
        if(selected){setView('dashboard');loadWorkspace(selected)}
        else setView('list')
      })
    } else {
      // Builder is deliberately a blank template: it never hydrates an existing bot.
      setForm({...EMPTY});setBot(null);setView('builder');setLoading(false)
    }
  },[user,mode,loadBots,loadWorkspace])

  function change(key,value){setForm(old=>({...old,[key]:value}))}
  async function openBot(selected){
    const params=new URLSearchParams(window.location.search);params.set('page','my_bots');params.set('bot',selected.slug)
    navigate('my_bots')
    window.history.replaceState({dgsPage:'my_bots'},'',window.location.pathname+'?'+params.toString())
    setView('dashboard');await loadWorkspace(selected)
  }
  function newBot(){
    const params=new URLSearchParams(window.location.search);params.set('page','chatbot_builder');params.delete('bot')
    setBuilderFromBots(true)
    navigate('chatbot_builder')
    window.history.replaceState({dgsPage:'chatbot_builder'},'',window.location.pathname+'?'+params.toString())
    setBot(null);setForm({...EMPTY});setPlan('starter');setView('builder');setNotice('');setError('')
  }
  async function save(e){
    e?.preventDefault();setBusy(true);setError('');setNotice('')
    const payload={...form,description:encodeBusinessInfo(form),...(bot?{slug:bot.slug}:{})};delete payload.faqs;delete payload.policies;const result=await post('/chatbot/register',payload)
    setBusy(false)
    if(!result.ok){setError(result.error||'Could not save chatbot details.');return}
    const saved=result.chatbot||{...form,slug:result.slug,chat_url:result.chat_url,plan:form.plan}
    saved.slug=result.slug||saved.slug;saved.chat_url=result.chat_url||saved.chat_url
    const params=new URLSearchParams(window.location.search);params.set('page','my_bots');params.set('bot',saved.slug)
    navigate('my_bots');window.history.replaceState({dgsPage:'my_bots'},'',window.location.pathname+'?'+params.toString())
    setBot(saved);setView('dashboard');setEditing(false);setNotice(bot?'Business information updated.':'Your new chatbot workspace has been created.')
    const all=await loadBots();setBots(all||[])
    const fresh=(all||[]).find(x=>x.slug===saved.slug)||saved
    await loadWorkspace(fresh)
  }
  async function subscribe(method){
    if(!bot)return
    if(method==='mpesa'&&!phone.trim()){setPaymentMessage('Enter the M-Pesa phone number.');return}
    setBusy(true);setPaymentMessage('')
    const data={plan,slug:bot.slug,...(method==='mpesa'?{phone}:{})}
    const result=await post(method==='mpesa'?'/chatbot/subscribe':'/chatbot/subscribe/card',data)
    setBusy(false)
    if(result.ok&&method==='card'&&result.url)window.location.assign(result.url)
    else if(result.ok&&result.checkout_id)setPaymentMessage('M-Pesa prompt sent. Approve it on your phone. This bot activates only after payment confirmation.')
    else setPaymentMessage(result.error||'Could not start payment.')
  }
  async function updateOrder(orderId,status){
    const result=await post('/chatbot/orders/status',{slug:bot.slug,order_id:orderId,status})
    if(!result.ok){setError(result.error||'Could not update order.');return}
    setOrders(old=>old.map(o=>o.order_id===orderId?{...o,status}:o));setNotice('Order status updated.')
  }
  async function refreshWorkspace(){
    const all=await loadBots()
    const selected=(all||[]).find(x=>x.slug===bot?.slug)
    if(selected)await loadWorkspace(selected)
  }
  const active=Boolean(bot?.plan_expires&&bot.plan_expires>=new Date().toISOString().slice(0,10))
  const expiry=bot?.plan_expires?new Date(bot.plan_expires+'T00:00:00').toLocaleDateString():'Not activated'
  const input=(key,label,placeholder,multi=false)=><div style={{marginBottom:12}}><label style={{display:'block',fontSize:12,fontWeight:700,color:'#cbd5e1',marginBottom:6}}>{label}</label>{multi?<textarea required={key==='products'} value={form[key]} onChange={e=>change(key,e.target.value)} placeholder={placeholder} style={{...field,minHeight:key==='products'?125:85}}/>:<input required={key==='business_name'||key==='contact'} type={key==='payment_url'?'url':'text'} value={form[key]} onChange={e=>change(key,e.target.value)} placeholder={placeholder} style={field}/>}</div>

  if(!user)return <main style={{background:'#0f172a',color:'#fff',padding:24}}><h1>Business chatbots</h1><button onClick={()=>navigate('login')}>Sign in</button></main>
  if(loading)return <main style={{minHeight:'100vh',background:'#0f172a',color:'#fff',display:'grid',placeItems:'center'}}>Loading your chatbot workspace…</main>

  if(view==='list')return <main style={{minHeight:'100vh',background:'#0f172a',color:'#f1f5f9',padding:'25px 16px 100px'}}>
    <header style={{maxWidth:950,margin:'0 auto 22px'}}><button onClick={()=>navigate('account')} style={{background:'none',border:0,color:'#93c5fd',padding:0,marginBottom:12}}>← Me</button><h1 style={{fontSize:27,fontWeight:900,margin:0}}>My Bots</h1><p style={muted}>Each business has its own customers, catalogue, orders and subscription.</p></header>
    <div style={{maxWidth:950,margin:'0 auto'}}>{error&&<p role="alert">{error}</p>}
      <button onClick={newBot} style={{width:'100%',padding:16,border:'1px dashed #3b82f6',borderRadius:14,background:'#10213a',color:'#bfdbfe',fontWeight:800,textAlign:'left',marginBottom:14}}>＋ Create New Bot <span style={{display:'block',fontWeight:400,fontSize:12,marginTop:4}}>Start with a fresh, empty business setup</span></button>
      {bots.length?bots.map(item=><article key={item.slug} style={{...panel,display:'flex',alignItems:'center',justifyContent:'space-between',gap:14,flexWrap:'wrap'}}>
        <div style={{minWidth:0,flex:1}}><h2 style={{fontSize:17,margin:'0 0 5px'}}>{item.business_name}</h2><p style={muted}>Plan: {item.plan||'starter'} · {item.subscription_status==='active'?'Active':item.subscription_status==='expired'?'Expired':'Not activated'}</p><p style={muted}>Renewal: {item.plan_expires||'Not yet subscribed'}</p></div>
        <button onClick={()=>openBot(item)} style={{padding:'11px 16px',border:0,borderRadius:9,background:'#2563eb',color:'#fff',fontWeight:800}}>Open dashboard →</button>
      </article>):<p style={{...muted,textAlign:'center',padding:28}}>You have not created a chatbot yet. Start with Create New Bot.</p>}
    </div>
  </main>

  if(view==='builder')return <main style={{minHeight:'100vh',background:'#0f172a',color:'#f1f5f9',paddingBottom:100}}>
    <header style={{padding:'26px 20px',background:'linear-gradient(120deg,#101c31,#172b49)',borderBottom:'1px solid #263b59'}}><button onClick={()=>builderFromBots?(navigate('my_bots'),setView('list')):navigate('tools')} style={{background:'none',border:0,color:'#93c5fd',padding:0,marginBottom:12}}>← {mode==='my-bots'?'My Bots':'Tools & Services'}</button><h1 style={{fontSize:27,fontWeight:900,margin:0}}>AI Chatbot Builder</h1><p style={muted}>A fresh setup template. Your existing bots are never loaded or changed here.</p></header>
    <form onSubmit={save} style={{maxWidth:850,margin:'22px auto',padding:'0 16px'}}>
      {error&&<p role="alert" style={{background:'#450a0a',padding:12,borderRadius:9}}>{error}</p>}
      <section style={panel}><h2>Business details</h2>{input('business_name','Business name *','Your business name')}{input('description','Business overview','What does your business do?',true)}{input('faqs','Frequently asked questions (FAQs)','Question: ...\\nAnswer: ...',true)}{input('policies','Business policies','Returns, refunds, delivery, cancellations, warranties, etc.',true)}{input('products','Products/services and prices *','One per line: Product - KSh 500 | Pickup: Town | Stock: 10',true)}{input('hours','Working hours','Monday–Saturday, 8am–6pm')}{input('contact','WhatsApp contact *','+254…')}{input('language','Assistant language','English')}{input('payment_url','Payment / ordering link','https://…')}</section>
      <section style={panel}><h2>Subscription plan</h2><p style={muted}>You can launch the business profile and subscribe separately.</p>{PLANS.map(p=><label key={p.id} style={{display:'flex',gap:10,padding:11,marginTop:8,background:'#0f172a',borderRadius:9}}><input type="radio" checked={plan===p.id} onChange={()=>{setPlan(p.id);change('plan',p.id)}}/><strong>{p.name} — {p.price}</strong></label>)}</section>
      <button disabled={busy} type="submit" style={{width:'100%',padding:15,border:0,borderRadius:10,background:'#2563eb',color:'#fff',fontWeight:800}}>{busy?'Creating…':'Create My Bot'}</button>
    </form>
  </main>

  return <main style={{minHeight:'100vh',background:'#0f172a',color:'#f1f5f9',paddingBottom:100}}>
    <header style={{padding:'24px 20px',background:'linear-gradient(120deg,#101c31,#172b49)',borderBottom:'1px solid #263b59'}}><button onClick={()=>{navigate('my_bots');setView('list');loadBots()}} style={{background:'none',border:0,color:'#93c5fd',padding:0,marginBottom:12}}>← All My Bots</button><h1 style={{fontSize:26,fontWeight:900,margin:0}}>{bot?.business_name} dashboard</h1><p style={muted}>This workspace shows information for this business only.</p></header>
    <div style={{maxWidth:1000,margin:'20px auto',padding:'0 15px'}}>
      {error&&<p role="alert" style={{background:'#450a0a',padding:12,borderRadius:9}}>{error}</p>}{notice&&<p role="status" style={{background:'#052e2b',padding:12,borderRadius:9,color:'#99f6e4'}}>{notice}</p>}
      <section style={panel}><h2>Subscription</h2><p style={{color:active?'#4ade80':'#fbbf24',fontWeight:800}}>{active?'ACTIVE':bot?.plan_expires?'EXPIRED':'NOT ACTIVATED'}</p><p style={muted}>Plan: {bot?.plan||'starter'} · Renewal date: {expiry}</p><div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:12}}>{PLANS.map(p=><label key={p.id} style={{fontSize:12,background:'#0f172a',padding:9,borderRadius:8}}><input type="radio" checked={plan===p.id} onChange={()=>setPlan(p.id)}/> {p.name} · {p.price}</label>)}</div><input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="M-Pesa phone number" style={{...field,marginTop:10}}/><div style={{display:'flex',gap:8,marginTop:8}}><button disabled={busy} onClick={()=>subscribe('mpesa')} style={{flex:1,padding:11,border:0,borderRadius:9,background:'#15803d',color:'#fff'}}>M-Pesa</button><button disabled={busy} onClick={()=>subscribe('card')} style={{flex:1,padding:11,border:0,borderRadius:9,background:'#1d4ed8',color:'#fff'}}>Visa / Card</button></div>{paymentMessage&&<p role="status" style={muted}>{paymentMessage}</p>}</section>
      <section style={panel}><h2>Customer channel</h2><input readOnly value={bot?.chat_url||('https://dgs1.vercel.app/chat/'+bot?.slug)} style={field}/><div style={{display:'flex',gap:8,marginTop:9,flexWrap:'wrap'}}><button onClick={()=>navigator.clipboard.writeText(bot?.chat_url||'')} style={{padding:10,background:'#2563eb',color:'#fff',border:0,borderRadius:8}}>Copy link</button><a href={bot?.chat_url} target="_blank" rel="noreferrer" style={{padding:10,background:'#334155',color:'#fff',borderRadius:8,textDecoration:'none'}}>Open chat ↗</a></div></section>
      <section style={panel}><h2>Business overview</h2><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))',gap:10}}>{[{label:'Messages',value:stats.total},{label:'Today',value:stats.today},{label:'Orders',value:orders.length},{label:'Analysed',value:analytics.messages_analyzed}].map(x=><div key={x.label} style={{background:'#0f172a',padding:14,borderRadius:10}}><strong style={{fontSize:24}}>{x.value}</strong><p style={muted}>{x.label}</p></div>)}</div></section>
      <section style={panel}><div style={{display:'flex',justifyContent:'space-between',gap:8}}><h2>Orders</h2><button onClick={refreshWorkspace} style={{background:'#334155',color:'#fff',border:0,borderRadius:8,padding:8}}>Refresh</button></div>{orders.length?orders.map(o=><article key={o.order_id} style={{padding:12,borderTop:'1px solid #334155'}}><strong>{o.order_id}</strong><select aria-label={'Order status '+o.order_id} value={o.status||'New'} onChange={e=>updateOrder(o.order_id,e.target.value)} style={{float:'right',background:'#172b45',color:'#fff',padding:6,borderRadius:7}}>{['New','Confirmed','Preparing','Ready for pickup','Dispatched','Delivered','Cancelled'].map(x=><option key={x}>{x}</option>)}</select><p style={muted}>{(o.items||[]).map(i=>i.name+' × '+i.quantity).join(', ')}</p><strong>{o.currency==='USD'?'$':'KSh '}{money(o.total)}</strong></article>):<p style={muted}>No orders yet.</p>}</section>
      <section style={panel}><h2>Products and services</h2><div style={{overflowX:'auto'}}><table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}><thead><tr><th align="left">Product / service</th><th align="left">Price</th><th align="left">Pickup</th></tr></thead><tbody>{products.map((p,i)=><tr key={i}><td style={{padding:'9px 4px',borderTop:'1px solid #334155'}}>{p.name}</td><td style={{padding:'9px 4px',borderTop:'1px solid #334155'}}>{p.price}</td><td style={{padding:'9px 4px',borderTop:'1px solid #334155'}}>{p.pickup}</td></tr>)}</tbody></table></div></section>
      <section style={panel}><h2>Business settings</h2>{!editing?<button onClick={()=>setEditing(true)} style={{padding:11,background:'#334155',color:'#fff',border:0,borderRadius:8}}>Edit business details</button>:<form onSubmit={save}>{input('business_name','Business name','')}{input('description','Business overview','',true)}{input('faqs','Frequently asked questions (FAQs)','Question: ...\\nAnswer: ...',true)}{input('policies','Business policies','Returns, refunds, delivery, cancellations, warranties, etc.',true)}{input('products','Products and prices','',true)}{input('hours','Working hours','')}{input('contact','WhatsApp contact','')}{input('language','Language','')}{input('payment_url','Payment link','')}<button disabled={busy} style={{padding:11,background:'#2563eb',color:'#fff',border:0,borderRadius:8}}>Save changes</button><button type="button" onClick={()=>setEditing(false)} style={{padding:11,marginLeft:8}}>Cancel</button></form>}</section>
      <section style={panel}><h2>Recent conversations</h2>{conversations.length?conversations.map((c,i)=><article key={c.id||i} style={{borderTop:'1px solid #334155',padding:'9px 0'}}><small style={muted}>{c.ts?new Date(c.ts*1000).toLocaleString():''}</small><p><b>Customer:</b> {c.message}</p><p style={{color:'#cbd5e1'}}><b>Bot:</b> {c.reply}</p></article>):<p style={muted}>No conversations yet.</p>}</section>
      <section style={panel}><h2>Payment history</h2>{payments.length?payments.map((p,i)=><p key={p.checkout_id||i} style={{borderTop:'1px solid #334155',padding:8,fontSize:12}}>{p.skill} · KSh {money(p.amount)} · {p.status}</p>):<p style={muted}>No payments recorded for this bot.</p>}</section>
    </div>
  </main>
}
