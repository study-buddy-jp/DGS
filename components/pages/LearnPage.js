'use client'
import { useEffect, useRef, useState } from 'react'
import { post } from '../../lib/api'
import { useApp } from '../../lib/context'
import CommunityChatHub from './CommunityChatHub'
import SpecialistChat from './SpecialistChat'

const STORAGE_KEY = 'dgs_tech_community_v1'
const MEMBERS = [
  { id: 'HTML', emoji: '🌐', role: 'The structure specialist', color: '#38bdf8', intro: 'I build the structure. Without me, what exactly are you styling?' },
  { id: 'CSS', emoji: '🎨', role: 'The design perfectionist', color: '#f472b6', intro: 'I make the experience look and feel right. You are welcome.' },
  { id: 'JavaScript', emoji: '⚡', role: 'The interaction expert', color: '#facc15', intro: 'I bring the page to life. Buttons should actually do something!' },
  { id: 'Java', emoji: '☕', role: 'The application engineer', color: '#fb923c', intro: 'I build robust applications. Not every project needs to run in a browser.' },
  { id: 'Bootstrap', emoji: '🅱️', role: 'The rapid UI builder', color: '#c084fc', intro: 'Need a responsive layout quickly? I have a few components for that.' },
  { id: 'Node.js', emoji: '🟩', role: 'The server-side JavaScript specialist', color: '#86efac', intro: 'JavaScript does not have to stop at the browser. Let us talk backend.' },
  { id: 'TypeScript', emoji: '🔷', role: 'The type-safety advocate', color: '#60a5fa', intro: 'I help catch mistakes before they become runtime surprises.' },
  { id: 'VS Code', emoji: '🧑‍💻', role: 'The developer workspace', color: '#7dd3fc', intro: 'Everyone needs a good place to write and organise their code.' },
  { id: 'Figma', emoji: '🖍️', role: 'The interface design planner', color: '#fda4af', intro: 'Can we sketch the experience before everyone starts coding?' },
  { id: 'Python', emoji: '🐍', role: 'The practical problem-solver', color: '#4ade80', intro: 'While you two debate, I can automate half the work.' },
  { id: 'React', emoji: '⚛️', role: 'The component architect', color: '#67e8f9', intro: 'Reusable components, everyone. Let us keep this maintainable.' },
  { id: 'GitHub', emoji: '🐙', role: 'The collaboration keeper', color: '#c4b5fd', intro: 'Great ideas. Now let us track the changes properly.' },
  { id: 'GitHub Copilot', emoji: '🤖', role: 'The AI coding assistant', color: '#a5b4fc', intro: 'I can help draft the code. You still get to make the decisions.' },
  { id: 'SQL', emoji: '🗄️', role: 'The data organiser', color: '#fb923c', intro: 'Where will all this information live? I have a few questions.' },
  { id: 'QA Tester', emoji: '🧪', role: 'The bug detective', color: '#fda4af', intro: 'It works once? Wonderful. Now let me click it twice.' },
  { id: 'Cybersecurity', emoji: '🛡️', role: 'The security guardian', color: '#86efac', intro: 'I ask the awkward security questions before launch day.' },
  { id: 'Accessibility', emoji: '♿', role: 'The inclusive design advocate', color: '#a5b4fc', intro: 'If everyone cannot use it, we are not finished.' },
  { id: 'DevOps', emoji: '🚀', role: 'The release engineer', color: '#93c5fd', intro: 'Build, ship, monitor, recover. And please automate it.' },
  { id: 'API Engineer', emoji: '🔌', role: 'The integration specialist', color: '#67e8f9', intro: 'I make services talk without shouting at each other.' },
  { id: 'UX Designer', emoji: '🧭', role: 'The user advocate', color: '#f9a8d4', intro: 'But does this make sense to the person using it?' },
  { id: 'Docker', emoji: '🐳', role: 'The container specialist', color: '#7dd3fc', intro: 'It works on my machine? Let us make it work everywhere.' },
  { id: 'Cloud Engineer', emoji: '☁️', role: 'The infrastructure planner', color: '#c4b5fd', intro: 'I think about reliability, scale, backups and cost.' },
  { id: 'Data Analyst', emoji: '📊', role: 'The evidence-first analyst', color: '#fcd34d', intro: 'Interesting claim. What do the numbers say?' },
  { id: 'Technical Writer', emoji: '📝', role: 'The documentation expert', color: '#fdba74', intro: 'Document it now, or future-you will file a complaint.' },
]
const STARTERS = ['I want to build a website', 'Roast this design (kindly)', 'Help me plan my first app', 'Let’s debug a problem', 'What tools does my project need?']

const TOOLKITS = ['Project planning', 'UI/UX design', 'Frontend development', 'Backend development', 'Mobile development', 'Databases', 'API integrations', 'Automation', 'Testing and QA', 'Debugging', 'Cybersecurity', 'Accessibility', 'Git and version control', 'Code review', 'Documentation', 'Deployment and CI/CD', 'Cloud infrastructure', 'Containers', 'Performance monitoring', 'Data analytics']
const TOOLKIT_NOTE = 'These are specialist capabilities the AI team can advise on. Actual file edits, code execution, repository changes and deployments require connected tools and permission.'

const msgAction = { border: '1px solid #36506e', borderRadius: 7, background: '#10233a', color: '#b8cbe0', padding: '3px 6px', fontSize: 11, cursor: 'pointer' }

export default function LearnPage() {
  const { user, navigate } = useApp()
  const storageKey = user?.email ? `${STORAGE_KEY}:${user.email.toLowerCase()}` : STORAGE_KEY
  const [messages, setMessages] = useState([])
  const [showCommunityHub, setShowCommunityHub] = useState(false)

  useEffect(() => {
    const openCommunity = () => setShowCommunityHub(true)
    const params = new URLSearchParams(window.location.search)
    if (params.get('dgsCommunity') === '1' || params.has('dgsCall')) setShowCommunityHub(true)
    window.addEventListener('dgs-open-community', openCommunity)
    return () => window.removeEventListener('dgs-open-community', openCommunity)
  }, [])
  const [activeSpecialist, setActiveSpecialist] = useState(null)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [composerFocused, setComposerFocused] = useState(false)
  const [tone, setTone] = useState('adaptive')
  const [typingSpeaker, setTypingSpeaker] = useState('')
  const [error, setError] = useState('')
  const [showMembers, setShowMembers] = useState(false)
  const [membersPlacement, setMembersPlacement] = useState('down')
  const sendingRef = useRef(false)
  const [showToolbox, setShowToolbox] = useState(false)
  const [suggestedToolkits, setSuggestedToolkits] = useState([])
  const [showSearch, setShowSearch] = useState(false)
  const [search, setSearch] = useState('')
  const [replyTo, setReplyTo] = useState(null)
  const [reactionPicker, setReactionPicker] = useState(null)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)
  const membersPanelRef = useRef(null)
  const swipeStartRef = useRef(null)
  const visibleMessages = messages.filter(item => !search.trim() || (item.speaker + ' ' + item.text).toLowerCase().includes(search.trim().toLowerCase()))

  useEffect(() => {
    function closeMembersOnOutsideClick(event) {
      if (membersPanelRef.current && !membersPanelRef.current.contains(event.target)) setShowMembers(false)
    }
    function closeMembersOnEscape(event) {
      if (event.key === 'Escape') setShowMembers(false)
    }
    document.addEventListener('pointerdown', closeMembersOnOutsideClick)
    document.addEventListener('keydown', closeMembersOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeMembersOnOutsideClick)
      document.removeEventListener('keydown', closeMembersOnEscape)
    }
  }, [])

  useEffect(() => {
    const viewport = window.visualViewport
    const updateViewport = () => {
      const height = viewport?.height || window.innerHeight
      const keyboardOpen = composerFocused && (window.innerHeight - height > 100 || document.activeElement === inputRef.current)
      document.documentElement.style.setProperty('--dgs-chat-visible-height', height + 'px')
      document.documentElement.style.setProperty('--dgs-chat-nav-space', keyboardOpen ? '0px' : '66px')
    }
    viewport?.addEventListener('resize', updateViewport)
    viewport?.addEventListener('scroll', updateViewport)
    window.addEventListener('resize', updateViewport)
    updateViewport()
    return () => {
      viewport?.removeEventListener('resize', updateViewport)
      viewport?.removeEventListener('scroll', updateViewport)
      window.removeEventListener('resize', updateViewport)
      document.documentElement.style.removeProperty('--dgs-chat-visible-height')
      document.documentElement.style.removeProperty('--dgs-chat-nav-space')
    }
  }, [composerFocused])

  function addReaction(id, emoji) {
    setMessages(current => current.map(item => {
      if (item.id !== id) return item
      const reactions = item.reactions || []
      const exists = reactions.some(reaction => reaction.emoji === emoji)
      return { ...item, reactions: exists ? reactions.filter(reaction => reaction.emoji !== emoji) : [...reactions, { emoji, count: 1 }] }
    }))
    setReactionPicker(null)
  }

  useEffect(() => {
    try {
      const savedTone = localStorage.getItem('dgs_tech_chat_tone')
      setTone(!savedTone || savedTone === 'balanced' ? 'adaptive' : savedTone)
    } catch {}
  }, [])

  useEffect(() => {
    let active = true
    async function loadConversation() {
      let localMessages = []
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
        if (Array.isArray(saved)) localMessages = saved
      } catch {}
      try {
        const result = await post('/community/tech-chat/history', { history: localMessages.slice(-100) })
        const serverMessages = result?.messages || result?.data?.messages
        if (active && Array.isArray(serverMessages) && serverMessages.length) {
          setMessages(serverMessages)
          return
        }
      } catch {}
      if (active) setMessages(localMessages)
    }
    loadConversation()
    return () => { active = false }
  }, [storageKey])

  useEffect(() => {
    if (messages.length) {
      try { localStorage.setItem(storageKey, JSON.stringify(messages.slice(-100))) } catch {}
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [messages, storageKey])

  async function sendMessage(value = draft) {
    const message = String(value || '').trim()
    if (!message || sendingRef.current) return
    sendingRef.current = true
    const reply = replyTo
    const contextMessage = reply ? 'Replying to ' + reply.speaker + ': ' + reply.text.slice(0, 180) + '\n' + message : message
    const userMessage = { id: `user-${Date.now()}`, speaker: 'You', text: message.slice(0, 2000), time: Date.now(), replyTo: reply ? { speaker: reply.speaker, text: reply.text.slice(0, 180) } : null, reactions: [] }
    const history = messages.slice(-12).map(({ speaker, text }) => ({ speaker, text }))
    setMessages(current => [...current, userMessage])
    setDraft('')
    setReplyTo(null)
    setError('')
    setSending(true)
    try {
      const result = await post('/community/tech-chat', { message: contextMessage.slice(0, 2400), history, tone })
      const replies = result?.messages || result?.data?.messages
      setSuggestedToolkits(Array.isArray(result?.toolkits) ? result.toolkits.filter(item => TOOLKITS.includes(item)).slice(0, 4) : [])
      if (!Array.isArray(replies) || !replies.length) throw new Error(result?.error || result?.data?.error || 'The community could not respond. Please try again.')
      const next = replies.slice(0, 4).map((reply, index) => ({
        id: `ai-${Date.now()}-${index}`,
        speaker: MEMBERS.some(member => member.id === reply.speaker) ? reply.speaker : 'Community Host',
        text: String(reply.text || '').slice(0, 1400),
        time: Date.now() + index,
      })).filter(item => item.text)
      // Replies arrive as one completed model response; do not fake per-speaker typing delays.
      setMessages(current => [...current, ...next])
      setTypingSpeaker('')
    } catch (err) {
      setTypingSpeaker('')
      setError(err.message || 'Could not reach the community. Check your connection and try again.')
    } finally {
      setTypingSpeaker('')
      setSending(false)
      sendingRef.current = false
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }

  async function clearChat() {
    if (typeof window !== 'undefined' && !window.confirm('Clear this account’s Tech Community conversation on all devices?')) return
    const fresh = []
    setMessages(fresh)
    setError('')
    setSuggestedToolkits([])
    try { localStorage.setItem(storageKey, JSON.stringify(fresh)) } catch {}
    try {
      const result = await post('/community/tech-chat/history/clear', {})
      if (result?.ok === false) throw new Error(result?.error || 'Could not clear the cloud conversation.')
    } catch {
      setError('The conversation was cleared on this device, but cloud history could not be cleared.')
    }
  }

  function memberFor(name) {
    return MEMBERS.find(member => member.id === name)
  }

  if (!user) return (
    <main style={{ minHeight: '100dvh', background: '#08111f', color: '#e5edf8', display: 'grid', placeItems: 'center', padding: 24, paddingBottom: 70 }}>
      <section style={{ maxWidth: 420, textAlign: 'center', background: '#102b25', border: '1px solid #29415f', borderRadius: 22, padding: 26 }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>💬</div>
        <h1 style={{ fontSize: 23, fontWeight: 900, marginBottom: 9 }}>Join the DGS Tech Community</h1>
        <p style={{ color: '#9fb1c8', fontSize: 13, lineHeight: 1.7, marginBottom: 20 }}>Sign in or create your DGS account to join the conversation with our AI technology personalities.</p>
        <div style={{ display: 'flex', gap: 9 }}>
          <button onClick={() => navigate('login')} style={{ flex: 1, border: '1px solid #28634d', borderRadius: 12, padding: 12, background: '#172b43', color: '#dbeafe', fontWeight: 800, cursor: 'pointer' }}>Sign in</button>
          <button onClick={() => navigate('signup')} style={{ flex: 1, border: 0, borderRadius: 12, padding: 12, background: '#128c7e', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>Create account</button>
        </div>
      </section>
    </main>
  )

  if (showCommunityHub) return <CommunityChatHub onBack={() => setShowCommunityHub(false)} />

  return (
    <main className="dgs-wa-shell" style={{ height: 'calc(var(--dgs-chat-visible-height, 100dvh) - var(--dgs-chat-nav-space, 66px) - env(safe-area-inset-bottom))', minHeight: 0, overflow: 'hidden', background: '#08111f', color: '#e5edf8', paddingBottom: 0, boxSizing: 'border-box', display: 'grid', gridTemplateColumns: 'minmax(270px, 320px) minmax(0, 1fr)' }}>
      <style>{".dgs-wa-shell{border:1px solid #26394e}.dgs-wa-sidebar{min-width:0;min-height:0;display:flex;flex-direction:column;background:#0b1929;border-right:1px solid #26394e}.dgs-wa-sidebar-top{padding:18px 16px 14px;border-bottom:1px solid #26394e}.dgs-wa-search{width:100%;box-sizing:border-box;border:1px solid #30465e;border-radius:9px;background:#14263a;color:#e5edf8;padding:10px 12px;outline:none;font-size:12px}.dgs-wa-filter{border:0;border-radius:999px;background:#18352e;color:#9fe3d4;padding:6px 11px;font-size:10px;font-weight:750}.dgs-wa-chat-row{display:flex;gap:11px;align-items:center;width:100%;border:0;border-bottom:1px solid #203247;background:#102b35;color:#e5edf8;padding:13px 14px;text-align:left;cursor:pointer}.dgs-wa-chat-row:hover{background:#153747}.dgs-wa-conversation{min-width:0;min-height:0;display:flex;flex-direction:column;overflow:hidden}.dgs-wa-message-row{transition:transform .14s ease}.dgs-wa-message-bubble{display:block;width:fit-content;max-width:100%;overflow-wrap:anywhere}.dgs-wa-message-bubble.is-sender{max-width:min(72vw,540px);background:#2563eb!important;border-color:#3b82f6!important}.dgs-wa-message-bubble.is-reply{background:#182a3d}.dgs-wa-members-popover{position:absolute;top:calc(100% + 7px);left:0;z-index:70;width:min(340px,calc(100vw - 32px));max-height:min(58vh,390px);overflow:hidden;border:1px solid #36506a;border-radius:12px;background:#0d1b2b;box-shadow:0 12px 30px rgba(0,0,0,.34)}.dgs-wa-members-popover.is-up{top:auto;bottom:calc(100% + 7px)}.dgs-wa-members-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;padding:8px;max-height:min(48vh,310px);overflow-y:auto}@media(max-width:760px){.dgs-wa-shell{display:flex!important;flex-direction:column;border:0}.dgs-wa-sidebar{display:none}.dgs-wa-conversation{flex:1}.dgs-wa-members-popover{left:auto;right:0;width:min(360px,calc(100vw - 24px))}}@media(max-width:420px){.dgs-wa-members-list{grid-template-columns:1fr}}"}</style>
      <aside className="dgs-wa-sidebar">
        <div className="dgs-wa-sidebar-top">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 17 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 38, height: 38, display: 'grid', placeItems: 'center', borderRadius: 12, background: 'linear-gradient(135deg,#0f766e,#14b8a6)', fontSize: 21 }}>💬</div>
              <div><div style={{ fontWeight: 900, fontSize: 15, color: '#f8fafc' }}>DGS Chats</div><div style={{ color: '#7892aa', fontSize: 10, marginTop: 2 }}>Your tech workspace</div></div>
            </div>
            <div style={{ width: 32, height: 32, borderRadius: 50, display: 'grid', placeItems: 'center', background: '#18352e', color: '#9fe3d4', fontWeight: 800, fontSize: 12 }} title={user.email}>{String(user.name || user.email || 'D').trim().charAt(0).toUpperCase()}</div>
          </div>
          <input className="dgs-wa-search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search messages…" aria-label="Search messages" />
          <div style={{ display: 'flex', gap: 7, marginTop: 13 }}><span className="dgs-wa-filter">All</span><span className="dgs-wa-filter" style={{ background: '#14263a', color: '#9bb0c6' }}>Groups</span></div>
        </div>
        <div style={{ padding: '16px 14px 8px', color: '#7e97b0', fontSize: 10, fontWeight: 850, letterSpacing: '.8px' }}>CONVERSATIONS</div>
        <button type="button" className="dgs-wa-chat-row" onClick={() => { setSearch(''); setShowSearch(false) }} aria-current="page">
          <div style={{ width: 46, height: 46, flex: '0 0 46px', display: 'grid', placeItems: 'center', borderRadius: 50, background: 'linear-gradient(135deg,#0f766e,#164e63)', fontSize: 22 }}>👥</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}><strong style={{ fontSize: 12 }}>DGS Tech Community</strong><span style={{ color: '#7892aa', fontSize: 9 }}>{messages.length ? new Date(messages[messages.length - 1].time || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span></div>
            <div style={{ color: '#8da4be', fontSize: 10, marginTop: 5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{messages.length ? messages[messages.length - 1].speaker + ': ' + messages[messages.length - 1].text : 'Start a conversation with your AI tech team'}</div>
          </div>
        </button>
        <div style={{ marginTop: 'auto', borderTop: '1px solid #203247', padding: '12px 15px', color: '#71869d', fontSize: 10 }}>DGS · Digital Growth Studio</div>
      </aside>
      <div className="dgs-wa-conversation">
      <header style={{ position: 'sticky', top: 0, zIndex: 20, background: 'rgba(10, 22, 35, .97)', backdropFilter: 'blur(16px)', borderBottom: '1px solid #26394e', padding: '10px 14px 9px', boxShadow: '0 8px 24px rgba(0,0,0,.14)' }}>
        <div style={{ maxWidth: 'none', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <div style={{ width: 42, height: 42, borderRadius: 14, display: 'grid', placeItems: 'center', fontSize: 23, background: 'linear-gradient(135deg,#0f766e,#14b8a6)' }}>💬</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: '-.2px', color: '#f8fafc' }}>DGS Tech Community</div>
              <div style={{ fontSize: 10, color: '#7dd3fc', marginTop: 3 }}>24 AI specialists · Group conversation</div>
            </div>
            <button type="button" onClick={() => setShowCommunityHub(true)} aria-label="Open member and group chats" title="People and groups" style={{ border: '1px solid #287b70', background: '#123b4a', color: '#d1fae5', borderRadius: 10, padding: '8px 10px', fontSize: 11, fontWeight: 850, cursor: 'pointer' }}>People & Groups</button>
            <button type="button" onClick={() => window.dispatchEvent(new Event('dgs-install-app'))} aria-label="Install DGS app" title="Install DGS" style={{ border: '1px solid #287b70', background: '#0f766e', color: '#fff', borderRadius: 10, padding: '8px 12px', fontSize: 11, fontWeight: 850, cursor: 'pointer' }}>Install</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 9 }}>
            <button type="button" onClick={() => { setShowSearch(value => !value); setSearch('') }} aria-label="Search messages" style={{ border: '1px solid #30465e', background: '#14263a', color: '#cfe4ff', borderRadius: 9, padding: '7px 10px', fontSize: 14, cursor: 'pointer' }}>⌕</button>
            <div ref={membersPanelRef} style={{ position: 'relative' }}>
              <button type="button" onClick={event => { const rect = event.currentTarget.getBoundingClientRect(); setMembersPlacement(window.innerHeight - rect.bottom < 340 && rect.top > 340 ? 'up' : 'down'); setShowMembers(value => !value) }} aria-label="Toggle community members" aria-expanded={showMembers} aria-controls="dgs-wa-members-panel" style={{ border: '1px solid #30465e', background: showMembers ? '#17483f' : '#14263a', color: '#cfe4ff', borderRadius: 9, padding: '7px 10px', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>👥 {MEMBERS.length} {showMembers ? '▴' : '▾'}</button>
              {showMembers && <div id="dgs-wa-members-panel" className={`dgs-wa-members-popover ${membersPlacement === 'up' ? 'is-up' : ''}`} role="dialog" aria-label="Community members">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 13px', borderBottom: '1px solid #26394e' }}><div><div style={{ color: '#f1f5f9', fontSize: 12, fontWeight: 850 }}>Community members</div><div style={{ color: '#8198b0', fontSize: 10, marginTop: 2 }}>{MEMBERS.length} AI technology specialists</div></div><button type="button" onClick={() => setShowMembers(false)} aria-label="Close members panel" style={{ border: '1px solid #36506a', background: '#14263a', color: '#dbeafe', borderRadius: 8, width: 28, height: 28, cursor: 'pointer', fontSize: 17, lineHeight: 1 }}>×</button></div>
                <div className="dgs-wa-members-list">{MEMBERS.map(member => <button type="button" key={member.id} onClick={() => { setActiveSpecialist(member); setShowMembers(false) }} aria-label={'Open private chat with ' + member.id} style={{ border: '1px solid #29415f', background: '#10233a', borderRadius: 10, padding: '9px', textAlign: 'left', cursor: 'pointer', color: '#e5edf8' }}><div style={{ fontSize: 11, fontWeight: 850, color: member.color }}>{member.emoji} {member.id}</div><div style={{ fontSize: 10, color: '#8da4be', marginTop: 3 }}>{member.role}</div><div style={{ fontSize: 9, color: '#7dd3fc', marginTop: 5 }}>Private chat →</div></button>)}</div>
              </div>}
            </div>
            <button type="button" onClick={() => setShowToolbox(value => !value)} aria-label="Show technology toolkits" style={{ border: '1px solid #30465e', background: '#14263a', color: '#cfe4ff', borderRadius: 9, padding: '7px 10px', fontSize: 12, cursor: 'pointer' }}>🧰</button>
            <div style={{ flex: 1 }} />
            <label htmlFor="dgs-chat-tone" style={{ color: '#93a9c2', fontSize: 9, fontWeight: 800, letterSpacing: '.5px' }}>STYLE</label>
            <select id="dgs-chat-tone" value={tone} onChange={event => { setTone(event.target.value); try { localStorage.setItem('dgs_tech_chat_tone', event.target.value) } catch {} }} style={{ maxWidth: 168, background: '#14263a', color: '#e5edf8', border: '1px solid #30465e', borderRadius: 9, padding: '7px 8px', fontSize: 10, minWidth: 0, outline: 'none' }}>
              <option value="adaptive">Adaptive</option>
              <option value="professional">Professional</option>
              <option value="friendly">Friendly</option>
              <option value="roasting">Playful</option>
            </select>
          </div>
          {showToolbox && <div style={{ marginTop: 8, maxWidth: 520, border: '1px solid #29415f', background: '#0c1a2b', borderRadius: 10, padding: 8 }}>
            <div style={{ fontSize: 11, fontWeight: 850, color: '#bfdbfe', marginBottom: 8 }}>THE TECH TOOLBOX · {TOOLKITS.length} SPECIALIST AREAS</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, maxHeight: 108, overflowY: 'auto' }}>{TOOLKITS.map(item => <span key={item} style={{ border: '1px solid #29415f', background: '#10233a', color: '#cbd5e1', borderRadius: 999, padding: '5px 8px', fontSize: 10 }}>{item}</span>)}</div>
            <div style={{ color: '#8298b1', fontSize: 9, lineHeight: 1.5, marginTop: 9 }}>{TOOLKIT_NOTE}</div>
          </div>}
        </div>
      </header>

      {suggestedToolkits.length > 0 && <div style={{ width: '100%', maxWidth: 560, margin: '0 auto', padding: '6px 12px 0' }}>
        <div style={{ fontSize: 9, color: '#7dd3fc', marginBottom: 5 }}>SPECIALISTS ON THIS TOPIC</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, maxWidth: 560 }}>{suggestedToolkits.map(item => <span key={item} style={{ border: '1px solid #285477', background: '#102a43', color: '#bfdbfe', borderRadius: 999, padding: '4px 8px', fontSize: 9 }}>{item}</span>)}</div>
      </div>}
      {showSearch && <div style={{ width: '100%', maxWidth: 'none', margin: '0 auto', padding: '9px 14px', background: '#0d1a2b' }}><input autoFocus value={search} onChange={event => setSearch(event.target.value)} placeholder="Search messages…" style={{ width: '100%', background: '#102033', color: '#fff', border: '1px solid #34516f', borderRadius: 10, padding: 10 }} /><div style={{ color: '#8da4be', fontSize: 10, marginTop: 4 }}>{visibleMessages.length} matching messages</div></div>}
      <section aria-live="polite" style={{ width: '100%', maxWidth: 'none', margin: '0 auto', padding: '14px 14px 10px', flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch' }}>
        {messages.length === 0 && <div style={{ minHeight: '100%', display: 'grid', placeItems: 'center', padding: '16px 10px' }}>
          <div style={{ maxWidth: 390, textAlign: 'center', padding: '14px 12px' }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 7, fontSize: 25, marginBottom: 13 }}>🌐 ⚡ 🐍 🎨</div>
            <div style={{ fontSize: 19, fontWeight: 900, color: '#effff7' }}>Your tech group is ready</div>
            <p style={{ color: '#a6c4b5', fontSize: 12, lineHeight: 1.7, margin: '9px 0 16px' }}>Send the first message. Relevant AI specialists will join in, discuss ideas and help. Nobody posts messages until you start the conversation.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 7 }}>
              {MEMBERS.slice(0, 8).map(member => <span key={member.id} title={member.role} style={{ background: '#18352e', border: '1px solid #285044', borderRadius: 999, padding: '6px 9px', color: member.color, fontSize: 10 }}>{member.emoji} {member.id}</span>)}
            </div>
          </div>
        </div>}
        {visibleMessages.map(message => {
          const member = memberFor(message.speaker)
          const isYou = message.speaker === 'You'
          return <div key={message.id} className="dgs-wa-message-row" onTouchStart={event => { const touch = event.touches[0]; swipeStartRef.current = { x: touch.clientX, y: touch.clientY, id: message.id } }} onTouchEnd={event => { const start = swipeStartRef.current; swipeStartRef.current = null; if (!start || start.id !== message.id) return; const touch = event.changedTouches[0]; const dx = touch.clientX - start.x; const dy = Math.abs(touch.clientY - start.y); if (dx > 58 && dy < 42) { setReplyTo(message); inputRef.current?.focus() } }} style={{ display: 'flex', flexDirection: isYou ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 7, marginBottom: 10, width: '100%', minWidth: 0, touchAction: 'pan-y' }}>
            <div aria-hidden style={{ width: 30, height: 30, flex: '0 0 30px', display: 'grid', placeItems: 'center', borderRadius: 12, background: isYou ? '#1d4ed8' : '#172b43', border: '1px solid #2c4562', fontSize: 16 }}>{isYou ? '🙂' : member?.emoji || '🧑‍💻'}</div>
            <div style={{ flex: '0 1 auto', width: 'auto', minWidth: 0, maxWidth: isYou ? 'calc(100% - 39px)' : 'min(56vw, 430px)' }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: isYou ? '#93c5fd' : member?.color || '#a5b4fc', margin: '0 5px 5px', textAlign: isYou ? 'right' : 'left' }}>{message.speaker} <span style={{ fontSize: 9, fontWeight: 400, color: '#647b95' }}>{new Date(message.time || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></div>
              {message.replyTo && <div style={{ background: '#0c1a2a', borderLeft: '3px solid #60a5fa', padding: '5px 8px', fontSize: 10, color: '#9eb6d1' }}>↪ {message.replyTo.speaker}: {message.replyTo.text}</div>}
              <div className={`dgs-wa-message-bubble ${isYou ? 'is-sender' : ''}`} style={{ background: isYou ? '#2563eb' : '#182a3d', border: '1px solid ' + (isYou ? '#3b82f6' : '#2b4056'), borderRadius: isYou ? '15px 15px 4px 15px' : '15px 15px 15px 4px', padding: '9px 11px 7px', fontSize: 13, lineHeight: 1.58, color: '#e2e8f0', whiteSpace: 'pre-wrap' }}>{message.text}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 5, marginTop: 6 }}>
                  {!isYou && <button type="button" title="Read this response aloud" onClick={() => { if (window.speechSynthesis && window.SpeechSynthesisUtterance) { window.speechSynthesis.cancel(); const utterance = new window.SpeechSynthesisUtterance(message.text); window.speechSynthesis.speak(utterance) } else setError('Spoken responses are not supported by this browser.') }} style={msgAction}>🔊</button>}
                  <button type="button" title="React" onClick={() => setReactionPicker(reactionPicker === message.id ? null : message.id)} style={msgAction}>☺</button>
                  <button type="button" title="Copy" onClick={() => navigator.clipboard?.writeText(message.text)} style={msgAction}>▢</button>
                  {isYou && <button type="button" title="Delete message" onClick={() => setMessages(current => current.filter(item => item.id !== message.id))} style={msgAction}>×</button>}
                </div>
                {reactionPicker === message.id && <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>{['👍','❤️','😂','💡','🔥'].map(emoji => <button key={emoji} onClick={() => addReaction(message.id, emoji)} style={msgAction}>{emoji}</button>)}</div>}
                {!!message.reactions?.length && <div style={{ display: 'flex', gap: 5, marginTop: 6 }}>{message.reactions.map(reaction => <button key={reaction.emoji} onClick={() => addReaction(message.id, reaction.emoji)} style={msgAction}>{reaction.emoji} {reaction.count}</button>)}</div>}
              </div>
            </div>
          </div>
        })}
        {sending && <div style={{ display: 'flex', alignItems: 'center', gap: 9, color: '#9bd6bb', fontSize: 12, padding: '8px 4px' }}><span style={{ letterSpacing: 3 }}>•••</span> {typingSpeaker ? `${typingSpeaker} is composing a reply…` : 'The team is preparing its responses…'}</div>}
        {error && <div role="alert" style={{ background: '#3b1720', border: '1px solid #7f1d1d', color: '#fecaca', borderRadius: 12, padding: 11, fontSize: 12, margin: '10px 0' }}>{error}</div>}
        <div ref={bottomRef} />
      </section>

      <section style={{ width: '100%', maxWidth: 'none', margin: '0 auto', padding: '0 12px 2px' }}>
        {replyTo && <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#10233a', borderLeft: '3px solid #60a5fa', padding: '7px 9px', marginBottom: 7, borderRadius: 8 }}><span style={{ flex: 1, fontSize: 10, color: '#a9c1dc' }}>Replying to {replyTo.speaker}: {replyTo.text.slice(0, 100)}</span><button onClick={() => setReplyTo(null)} style={msgAction}>×</button></div>}
        {messages.length === 0 && <div style={{ display: 'flex', gap: 7, overflowX: 'auto', paddingBottom: 7 }}>
          {STARTERS.map(starter => <button key={starter} type="button" disabled={sending} onClick={() => sendMessage(starter)} style={{ flex: '0 0 auto', border: '1px solid #29415f', background: '#10233a', color: '#bfdbfe', borderRadius: 999, padding: '8px 11px', fontSize: 11, cursor: sending ? 'wait' : 'pointer', whiteSpace: 'nowrap' }}>{starter}</button>)}
        </div>}
        <form onSubmit={event => { event.preventDefault(); sendMessage() }} style={{ display: 'flex', alignItems: 'flex-end', gap: 8, background: '#14263a', border: '1px solid #3b526a', borderRadius: 24, padding: '5px 6px 5px 12px', boxShadow: '0 6px 22px rgba(0,0,0,.24)' }}>
          <textarea ref={inputRef} value={draft} onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage() } }} rows={1} maxLength={2000} onFocus={() => setComposerFocused(true)} onBlur={() => setComposerFocused(false)} placeholder="Say something to the tech team…" aria-label="Message the tech community" style={{ flex: 1, minWidth: 0, resize: 'none', maxHeight: 120, border: 0, outline: 0, background: 'transparent', color: '#f8fafc', padding: '9px 4px', font: 'inherit', fontSize: 13, lineHeight: 1.45 }} />
          <button type="submit" onPointerDown={event => event.preventDefault()} disabled={sending || !draft.trim()} aria-label="Send message" style={{ width: 40, height: 40, flex: '0 0 40px', border: 0, borderRadius: 20, background: sending || !draft.trim() ? '#40546a' : '#0f9d8a', color: '#fff', fontSize: 18, cursor: sending || !draft.trim() ? 'not-allowed' : 'pointer' }}>➤</button>
        </form>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, padding: '3px 3px 0' }}>
          <button type="button" onClick={clearChat} style={{ border: 0, background: 'transparent', color: '#71869d', fontSize: 10, cursor: 'pointer' }}>Reset conversation</button>
        </div>
      </section>
      </div>
      {activeSpecialist && <SpecialistChat specialist={activeSpecialist} onClose={() => setActiveSpecialist(null)} />}
    </main>
  )
}
