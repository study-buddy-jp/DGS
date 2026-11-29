'use client'
import { useState, useEffect } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'

const GROUPS = {
  '💻 Tech & Dev':     ['Web Development','Python Programming','JavaScript','Data Analysis','Cybersecurity','AI & Machine Learning'],
  '📱 Digital Marketing': ['Social Media Marketing','SEO','Email Marketing','Content Writing','Affiliate Marketing','Graphic Design'],
  '💼 Business':       ['Freelancing','Digital Entrepreneurship','Project Management','Financial Literacy','E-commerce'],
  '🎨 Creative':       ['Video Editing','Canva Design','Photography','Podcasting','Music Production'],
}

export default function LearnPage() {
  const { navigate, user } = useApp()
  const [openGroup, setOpenGroup] = useState(null)
  const [owned, setOwned] = useState([])

  useEffect(() => {
    if (user) {
      setOwned(user.skills || [])
    }
  }, [user])

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 80 }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
        padding: '28px 20px 24px',
      }}>
        <h1 style={{ fontSize: 24, fontWeight: 900, color: '#fff', marginBottom: 6 }}>🎓 Learn Skills</h1>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>
          25+ skills with lessons, quizzes and certificates
        </p>
      </div>

      <div style={{ padding: '16px' }}>
        {/* My learning shortcut */}
        {user && (
          <button
            onClick={() => navigate('my_learning')}
            style={{
              width: '100%', background: '#1e293b', border: '1px solid #2563eb',
              borderRadius: 14, padding: '14px 16px', cursor: 'pointer',
              textAlign: 'left', marginBottom: 16,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#93c5fd' }}>📚 Continue Learning</div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                {owned.length > 0 ? `${owned.length} skill${owned.length > 1 ? 's' : ''} unlocked` : 'Resume where you left off'}
              </div>
            </div>
            <span style={{ color: '#2563eb', fontSize: 18 }}>›</span>
          </button>
        )}

        {/* Skill groups */}
        {Object.entries(GROUPS).map(([group, skills]) => (
          <div key={group} style={{ marginBottom: 10 }}>
            <button
              onClick={() => setOpenGroup(openGroup === group ? null : group)}
              style={{
                width: '100%', background: '#1e293b',
                border: `1px solid ${openGroup === group ? '#2563eb' : '#334155'}`,
                borderRadius: openGroup === group ? '14px 14px 0 0' : 14,
                padding: '14px 16px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}
            >
              <span style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9' }}>{group}</span>
              <span style={{ color: '#64748b', fontSize: 16 }}>{openGroup === group ? '▲' : '▼'}</span>
            </button>

            {openGroup === group && (
              <div style={{
                background: '#0f172a', border: '1px solid #2563eb',
                borderTop: 'none', borderRadius: '0 0 14px 14px',
                padding: '8px',
              }}>
                {skills.map(skill => {
                  const isOwned = owned.includes(skill)
                  return (
                    <button
                      key={skill}
                      onClick={() => navigate('skill_' + skill.replace(/\s+/g, '_').toLowerCase())}
                      style={{
                        width: '100%', background: isOwned ? '#052e16' : '#1e293b',
                        border: `1px solid ${isOwned ? '#166534' : '#334155'}`,
                        borderRadius: 10, padding: '12px 14px', cursor: 'pointer',
                        textAlign: 'left', marginBottom: 6,
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ fontSize: 13, fontWeight: 600, color: isOwned ? '#86efac' : '#f1f5f9' }}>
                        {isOwned ? '✅ ' : ''}{skill}
                      </span>
                      <span style={{ fontSize: 11, color: isOwned ? '#22c55e' : '#64748b', fontWeight: 700 }}>
                        {isOwned ? 'Unlocked' : 'View →'}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
