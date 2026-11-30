'use client'
import { useEffect, useState } from 'react'
import { useApp } from '../../lib/context'
import { formatKes } from '../../lib/currency'

const GROUPS = {
  '💰 Money skills': ['Affiliate marketing', 'Digital marketing', 'Data entry'],
  '✍️ Freelance writing': ['Writing for freelancing', 'Transcribing', 'Copywriting'],
  '🎨 Creative skills': ['Video editing', 'Graphic design', 'Social media management', 'Advertising and ads'],
  '💻 Tech skills': ['Training AI', 'AI integration', 'AI video generation', 'AI data annotation', 'AI chatbot development', 'Python', 'HTML', 'JavaScript', 'CSS', 'Web development', 'App development', 'Coding basics', 'Cyber security', 'Ethical hacking'],
  '🎯 Content creation': ['Content creation tips'],
}

const PRICES = {
  'HTML': 500, 'CSS': 500, 'Coding basics': 500, 'Content creation tips': 500,
  'Data entry': 700, 'Transcribing': 700, 'Writing for freelancing': 700, 'Social media management': 700,
  'Python': 1000, 'JavaScript': 1000, 'Web development': 1000, 'App development': 1000,
  'Graphic design': 1000, 'Video editing': 1000, 'Digital marketing': 1000, 'Copywriting': 1000, 'Training AI': 1000,
  'Affiliate marketing': 1500, 'Advertising and ads': 1500, 'Cyber security': 1500, 'Ethical hacking': 1500,
  'AI video generation': 1800, 'AI integration': 1800, 'AI data annotation': 1800, 'AI chatbot development': 1800,
}

const ICONS = {
  'Affiliate marketing': '🔗', 'Digital marketing': '📣', 'Data entry': '⌨️',
  'Writing for freelancing': '✍️', 'Transcribing': '🎧', 'Copywriting': '📝',
  'Video editing': '🎬', 'Graphic design': '🎨', 'Social media management': '📱',
  'Advertising and ads': '📢', 'Training AI': '🤖', 'AI integration': '🔌',
  'AI video generation': '🎥', 'AI data annotation': '🏷️', 'AI chatbot development': '💬',
  'Python': '🐍', 'HTML': '🌐', 'JavaScript': '⚡', 'CSS': '🖌️',
  'Web development': '💻', 'App development': '📲', 'Coding basics': '🧩',
  'Cyber security': '🛡️', 'Ethical hacking': '🕵️', 'Content creation tips': '💡',
}

export default function LearnPage() {
  const { navigate, user } = useApp()
  const [openGroup, setOpenGroup] = useState(null)
  const [selectedSkill, setSelectedSkill] = useState(null)
  useEffect(() => {
    const restoreSelection = () => {
      const params = new URLSearchParams(window.location.search)
      const skill = params.get('skill')
      const group = params.get('group')
      const validGroup = Object.prototype.hasOwnProperty.call(GROUPS, group) ? group : null
      const validSkill = Object.values(GROUPS).some(items => items.includes(skill)) ? skill : null
      setOpenGroup(validGroup || (validSkill ? Object.keys(GROUPS).find(key => GROUPS[key].includes(validSkill)) : null))
      setSelectedSkill(validSkill)
    }
    restoreSelection()
    window.addEventListener('popstate', restoreSelection)
    return () => window.removeEventListener('popstate', restoreSelection)
  }, [])

  function saveLearnLocation(group, skill = null) {
    const url = new URL(window.location.href)
    url.searchParams.set('page', 'learn')
    if (group) url.searchParams.set('group', group)
    else url.searchParams.delete('group')
    if (skill) url.searchParams.set('skill', skill)
    else url.searchParams.delete('skill')
    window.history.pushState({ ...(window.history.state || {}), dgsPage: 'learn' }, '', url.pathname + url.search + url.hash)
  }

  const owned = user?.skills || []
  const progress = user?.progress || {}
  const certificates = user?.certs || []

  if (selectedSkill) {
    const done = progress[selectedSkill] || []
    const certificate = certificates.find(c => c.skill === selectedSkill)
    const isOwned = owned.includes(selectedSkill)
    return (
      <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 90 }}>
        <div style={{ padding: '24px 20px', background: 'linear-gradient(135deg, #1e3a8a, #2563eb)' }}>
          <button onClick={() => window.history.back()} style={{ background: 'none', border: 0, color: '#dbeafe', cursor: 'pointer', fontSize: 14, marginBottom: 18 }}>← All skills</button>
          <div style={{ fontSize: 36, marginBottom: 8 }}>{ICONS[selectedSkill] || '📘'}</div>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: '#fff', margin: 0 }}>{selectedSkill}</h1>
          <p style={{ fontSize: 13, color: '#dbeafe', marginTop: 8 }}>A structured learning path from beginner to advanced.</p>
        </div>
        <div style={{ padding: 16 }}>
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 16, marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>COURSE ACCESS</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: isOwned ? '#86efac' : '#f1f5f9', marginTop: 6 }}>{isOwned ? 'Unlocked' : formatKes(PRICES[selectedSkill] || 0)}</div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 6 }}>{isOwned ? `${done.length} lessons completed` : 'One payment unlocks the complete skill path on the original platform.'}</div>
            {certificate && <div style={{ marginTop: 10, color: '#86efac', fontSize: 12 }}>🏆 Certificate earned · {certificate.id}</div>}
          </div>
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Learning path</div>
            {['Level 1: Zero', 'Level 2: Beginner', 'Level 3: Intermediate', 'Level 4: Pro'].map(level => (
              <div key={level} style={{ padding: '10px 0', borderBottom: '1px solid #334155', color: '#cbd5e1', fontSize: 13 }}>{level}</div>
            ))}
            <p style={{ color: '#94a3b8', fontSize: 12, lineHeight: 1.6, marginTop: 12 }}>The lesson player, quizzes and certificate workflow are still being migrated into DGS. Your existing access and progress are shown above; this screen does not yet replace the original lesson experience.</p>
            <button onClick={() => navigate('my_learning')} style={{ width: '100%', background: '#2563eb', color: '#fff', border: 0, borderRadius: 10, padding: 12, fontWeight: 700, cursor: 'pointer', marginTop: 8 }}>View My Learning</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 90 }}>
      <div style={{ background: 'linear-gradient(135deg, #1e3a8a, #2563eb)', padding: '28px 20px 24px' }}>
        <h1 style={{ fontSize: 24, fontWeight: 900, color: '#fff', marginBottom: 6 }}>🎓 Learn Skills</h1>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>The original Skills Academy catalogue, grouped by subject.</p>
      </div>
      <div style={{ padding: 16 }}>
        {user && <button onClick={() => navigate('my_learning')} style={{ width: '100%', background: '#1e293b', border: '1px solid #2563eb', borderRadius: 14, padding: 14, cursor: 'pointer', textAlign: 'left', marginBottom: 16, color: '#93c5fd', fontWeight: 700 }}>📚 My Learning · {owned.length} unlocked skills →</button>}
        {Object.entries(GROUPS).map(([group, skills]) => (
          <div key={group} style={{ marginBottom: 10 }}>
            <button onClick={() => { const nextGroup = openGroup === group ? null : group; setOpenGroup(nextGroup); setSelectedSkill(null); saveLearnLocation(nextGroup); }} style={{ width: '100%', background: '#1e293b', border: `1px solid ${openGroup === group ? '#2563eb' : '#334155'}`, borderRadius: openGroup === group ? '14px 14px 0 0' : 14, padding: '14px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9' }}>{group} · {skills.length}</span>
              <span style={{ color: '#64748b' }}>{openGroup === group ? '▲' : '▼'}</span>
            </button>
            {openGroup === group && <div style={{ background: '#0f172a', border: '1px solid #2563eb', borderTop: 0, borderRadius: '0 0 14px 14px', padding: 8 }}>
              {skills.map(skill => <button key={skill} onClick={() => { setSelectedSkill(skill); saveLearnLocation(group, skill); }} style={{ width: '100%', background: owned.includes(skill) ? '#052e16' : '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', cursor: 'pointer', textAlign: 'left', marginBottom: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: owned.includes(skill) ? '#86efac' : '#f1f5f9' }}>{ICONS[skill] || '📘'} {skill}</span>
                <span style={{ fontSize: 11, color: owned.includes(skill) ? '#22c55e' : '#93c5fd', fontWeight: 700 }}>{owned.includes(skill) ? 'Unlocked' : formatKes(PRICES[skill] || 0)}</span>
              </button>)}
            </div>}
          </div>
        ))}
      </div>
    </div>
  )
}
