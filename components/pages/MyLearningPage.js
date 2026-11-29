'use client'
import { useState, useEffect } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'

export default function MyLearningPage() {
  const { user, navigate } = useApp()
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('progress')

  useEffect(() => {
    if (!user) return
    post('/learn/my', {}).then(r => { if (r.enrollments) setEnrollments(r.enrollments) }).finally(() => setLoading(false))
  }, [user])

  if (!user) return (
    <div style={{ minHeight: '100vh', background: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>📚</div>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>My Learning</h2>
      <p style={{ fontSize: 13, color: '#64748b', textAlign: 'center', marginBottom: 24 }}>Sign in to see your enrolled courses.</p>
      <button onClick={() => navigate('login')} style={{ background: '#2563eb', color: '#fff', fontWeight: 800, padding: '14px 32px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: 15 }}>Sign In →</button>
    </div>
  )

  const inProgress = enrollments.filter(e => e.progress < 100)
  const completed = enrollments.filter(e => e.progress >= 100)

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 90 }}>
      <div style={{ padding: '20px 16px 0', borderBottom: '1px solid #1e293b', position: 'sticky', top: 0, background: '#0f172a', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <button onClick={() => navigate('learn')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20, padding: 0 }}>←</button>
          <h1 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>📚 My Learning</h1>
        </div>
        <div style={{ display: 'flex' }}>
          {['progress', 'completed'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ flex: 1, background: 'none', border: 'none', borderBottom: tab === t ? '2px solid #2563eb' : '2px solid transparent', color: tab === t ? '#2563eb' : '#64748b', fontWeight: 700, fontSize: 13, padding: '10px 0', cursor: 'pointer', textTransform: 'capitalize' }}>{t === 'progress' ? `In Progress (${inProgress.length})` : `Completed (${completed.length})`}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: '16px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#64748b' }}>Loading…</div>
        ) : (tab === 'progress' ? inProgress : completed).length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 0' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>{tab === 'progress' ? '📖' : '🏆'}</div>
            <div style={{ color: '#64748b', fontSize: 14, marginBottom: 20 }}>
              {tab === 'progress' ? 'No courses in progress.' : 'No completed courses yet.'}
            </div>
            {tab === 'progress' && (
              <button onClick={() => navigate('learn')} style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '12px 24px', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: 14 }}>Browse Courses →</button>
            )}
          </div>
        ) : (tab === 'progress' ? inProgress : completed).map(e => (
          <div key={e.id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: 16, marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: 'linear-gradient(135deg, #1e3a8a, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                {e.emoji || '📗'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.course_name || e.skill}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{e.lessons_done || 0} / {e.total_lessons || '?'} lessons</div>
              </div>
              {e.progress >= 100 && <span style={{ fontSize: 20 }}>🏆</span>}
            </div>
            {/* Progress bar */}
            <div style={{ background: '#0f172a', borderRadius: 999, height: 6, overflow: 'hidden', marginBottom: 10 }}>
              <div style={{ background: 'linear-gradient(90deg, #2563eb, #7c3aed)', height: '100%', width: `${Math.min(e.progress || 0, 100)}%`, borderRadius: 999, transition: 'width 0.5s' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: '#64748b' }}>{Math.round(e.progress || 0)}% complete</span>
              <button
                onClick={() => navigate('learn')}
                style={{ background: '#2563eb', color: '#fff', fontWeight: 700, padding: '7px 14px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 12 }}
              >{e.progress >= 100 ? 'Review' : 'Continue →'}</button>
            </div>
          </div>
        ))}
      </div>

      {/* Skills earned */}
      {(user.skills || []).length > 0 && (
        <div style={{ padding: '0 16px 16px' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', letterSpacing: '0.08em', marginBottom: 10 }}>SKILLS EARNED</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {(user.skills || []).map(s => (
              <span key={s} style={{ background: '#1e293b', border: '1px solid #334155', color: '#93c5fd', fontSize: 12, fontWeight: 600, padding: '5px 12px', borderRadius: 999 }}>✓ {s}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
