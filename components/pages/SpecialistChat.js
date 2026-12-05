'use client'
import { useEffect, useRef, useState } from 'react'
import { post } from '../../lib/api'

export default function SpecialistChat({ specialist, onClose }) {
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    let active = true
    post('/community/tech-chat/specialist/history', { specialist: specialist.id })
      .then(result => {
        if (!active) return
        if (result?.ok === false) throw new Error(result.error || 'Could not load this private chat.')
        setMessages(result.messages || [])
      })
      .catch(err => { if (active) setError(err.message || 'Could not load this private chat.') })
    return () => {
      active = false
      if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel()
    }
  }, [specialist.id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages])

  async function send() {
    const message = draft.trim()
    if (!message || loading) return
    setLoading(true)
    setError('')
    setDraft('')
    try {
      const result = await post('/community/tech-chat/specialist/send', {
        specialist: specialist.id,
        message,
      })
      if (result?.ok === false) throw new Error(result.error || 'Message could not be sent.')
      setMessages(current => [...current, ...(result.messages || [])])
    } catch (err) {
      setDraft(message)
      setError(err.message || 'Message could not be sent.')
    } finally {
      setLoading(false)
    }
  }

  function speak(text) {
    if (typeof window === 'undefined' || !window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setError('Spoken responses are not supported by this browser.')
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new window.SpeechSynthesisUtterance(text)
    utterance.rate = 1
    utterance.pitch = 1
    window.speechSynthesis.speak(utterance)
  }

  return <div role="dialog" aria-modal="true" aria-label={'Private chat with ' + specialist.id} style={{position:'fixed',inset:0,zIndex:120,background:'rgba(2,8,18,.82)',display:'grid',placeItems:'center',padding:12}}>
    <section style={{width:'min(100%,620px)',height:'min(88dvh,760px)',display:'flex',flexDirection:'column',background:'#081522',color:'#e5edf8',border:'1px solid #29415f',borderRadius:16,overflow:'hidden',boxShadow:'0 20px 80px rgba(0,0,0,.45)'}}>
      <header style={{display:'flex',alignItems:'center',gap:10,padding:13,background:'#0b1929',borderBottom:'1px solid #26394e'}}>
        <span style={{fontSize:24}}>{specialist.emoji}</span>
        <div style={{flex:1,minWidth:0}}><b style={{display:'block',fontSize:14,color:specialist.color}}>{specialist.id}</b><small style={{color:'#91a8c0'}}>Private one-to-one AI conversation</small></div>
        <button onClick={()=>{if(window.speechSynthesis)window.speechSynthesis.cancel();onClose()}} style={{border:'1px solid #36506e',borderRadius:8,background:'#142b43',color:'#dbeafe',padding:'7px 10px',cursor:'pointer'}}>Close</button>
      </header>
      <div style={{flex:1,minHeight:0,overflowY:'auto',padding:13,display:'flex',flexDirection:'column',gap:10}}>
        {!messages.length&&!loading&&<p style={{margin:'auto',textAlign:'center',color:'#91a8c0',fontSize:12}}>Start a private conversation with {specialist.id}. Your history is separate from the main AI community chat.</p>}
        {messages.map((item,index)=><div key={item.id||index} style={{alignSelf:item.speaker==='You'?'flex-end':'flex-start',maxWidth:'min(86%,520px)',padding:'10px 12px',borderRadius:13,background:item.speaker==='You'?'#1d4ed8':'#14263a',border:'1px solid #29415f',overflowWrap:'anywhere'}}>
          <b style={{display:'block',fontSize:10,color:item.speaker==='You'?'#dbeafe':specialist.color,marginBottom:5}}>{item.speaker}</b>
          <div style={{fontSize:13,lineHeight:1.55,whiteSpace:'pre-wrap'}}>{item.text}</div>
          {item.speaker!=='You'&&<div style={{display:'flex',justifyContent:'flex-end',marginTop:7}}><button onClick={()=>speak(item.text)} style={{border:'1px solid #36506e',borderRadius:7,background:'#10233a',color:'#cfe4ff',padding:'4px 8px',fontSize:10,cursor:'pointer'}}>🔊 Read aloud</button></div>}
        </div>)}
        {loading&&<small style={{color:'#8fb9d9'}}> {specialist.id} is preparing a reply…</small>}
        <div ref={bottomRef}/>
      </div>
      {error&&<div role="status" style={{padding:'7px 12px',fontSize:11,color:'#fecaca',background:'#421f2a'}}>{error}</div>}
      <form onSubmit={event=>{event.preventDefault();send()}} style={{display:'flex',gap:7,padding:10,borderTop:'1px solid #26394e',background:'#0b1929'}}>
        <input value={draft} onChange={event=>setDraft(event.target.value)} placeholder={'Message ' + specialist.id + ' privately…'} style={{flex:1,minWidth:0,background:'#10243a',color:'#e5edf8',border:'1px solid #344b63',borderRadius:10,padding:'11px 12px',fontSize:13}}/>
        <button type="submit" disabled={loading||!draft.trim()} style={{border:0,borderRadius:9,background:'#145c58',color:'#fff',padding:'0 15px',fontWeight:800,cursor:'pointer'}}>Send</button>
      </form>
    </section>
  </div>
}
