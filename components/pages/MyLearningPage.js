'use client'
import { useState } from 'react'
import { useApp } from '../../lib/context'

export default function MyLearningPage() {
  const { user, navigate } = useApp()
  const [tab, setTab] = useState('progress')

  if (!user) return (
    <div style={{ minHeight: '100vh', background: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>📚</div>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>My Learning</h2>
      <p style={{ fontSize: 13, color: '#64748b', textAlign: 'center', marginBottom: 24 }}>Sign in to see your enrolled courses.</p>
      <button onClick={() => navigate('login')} style={{ background: '#2563eb', color: '#fff', fontWeight: 800, padding: '14px 32px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Sign In →</button>
    </div>
  )

  const skills = user.skills || []
  const progress = user.progress || {}
  const certificates = user.certs || []
  const completedSkills = new Set(certificates.map(c => c.skill))
  const visibleSkills = skills.filter(skill => tab === 'completed' ? completedSkills.has(skill) : !completedSkills.has(skill))
  const stats = user.stats || {}

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 90 }}>
      <div style={{ padding: '20px 16px 0', borderBottom: '1px solid #1e293b', position: 'sticky', top: 0, background: '#0f172a', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <button onClick={() => navigate('learn')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20, padding: 0 }}>←</button>
          <h1 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>📚 My Learning</h1>
        </div>
        <div style={{ display: 'flex' }}>
          {['progress', 'completed'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ flex: 1, background: 'none', border: 'none', borderBottom: tab === t ? '2px solid #2563eb' : '2px solid transparent', color: tab === t ? '#2563eb' : '#64748b', fontWeight: 700, fontSize: 13, padding: '10px 0', cursor: 'pointer', textTransform: 'capitalize' }}>{t === 'progress' ? `In Progress (${skills.length - completedSkills.size})` : `Completed (${completedSkills.size})`}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
          {[['Points', stats.points || 0], ['Rank', stats.rank || 'Starter'], ['Day streak', stats.streak || 0]].map(([label, value]) => (
            <div key={label} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 12, textAlign: 'center' }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#93c5fd' }}>{value}</div>
              <div style={{ fontSize: 10, color: '#64748b', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>

        {visibleSkills.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 8px' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>{tab === 'progress' ? '📖' : '🏆'}</div>
            <div style={{ color: '#64748b', fontSize: 14, marginBottom: 20 }}>
              {tab === 'progress' ? 'No unlocked courses in progress.' : 'No certificates yet.'}
            </div>
            {tab === 'progress' && <button onClick={() => navigate('learn')} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '12px 24px', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: 14 }}>Browse Skills →</button>}
          </div>
        ) : visibleSkills.map(skill => {
          const lessons = progress[skill] || []
          const cert = certificates.find(c => c.skill === skill)
          return (
            <div key={skill} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 16, marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9' }}>{skill}</div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>{lessons.length} lessons completed</div>
                </div>
                {cert && <span style={{ fontSize: 20 }} title="Certificate earned">🏆</span>}
              </div>
              <button onClick={() => navigate('learn')} style={{ marginTop: 12, background: '#2563eb', color: '#fff', fontWeight: 700, padding: '8px 14px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 12 }}>Browse lessons →</button>
            </div>
          )
        })}
      </div>

      {certificates.length > 0 && (
        <div style={{ padding: '0 16px 20px' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', letterSpacing: '0.08em', marginBottom: 10 }}>MY CERTIFICATES</div>
          {certificates.map(c => (
            <div key={c.id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: 12, marginBottom: 8 }}>
              <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 13 }}>{c.skill}</div>
              <div style={{ color: '#64748b', fontSize: 11, marginTop: 4 }}>{c.id}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
