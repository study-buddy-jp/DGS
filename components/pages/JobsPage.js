'use client'
import { useState, useEffect } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'

const CATEGORIES = ['All', 'Web Dev', 'Mobile', 'Design', 'Writing', 'Marketing', 'Data', 'Other']

export default function JobsPage() {
  const { navigate } = useApp()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [cat, setCat] = useState('All')
  const [search, setSearch] = useState('')

  useEffect(() => {
    post('/jobs/list', {}).then(r => {
      if (r.jobs) setJobs(r.jobs)
    }).finally(() => setLoading(false))
  }, [])

  const filtered = jobs.filter(j => {
    const matchCat = cat === 'All' || j.category === cat
    const matchSearch = !search || j.title?.toLowerCase().includes(search.toLowerCase()) || j.description?.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const sponsored = jobs.filter(j => j.is_sponsored && j.sponsored_active)

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', paddingBottom: 90 }}>
      {/* Header */}
      <div style={{ padding: '20px 16px 12px', background: '#0f172a', borderBottom: '1px solid #1e293b', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <button onClick={() => navigate('earn')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20, padding: 0 }}>←</button>
          <h1 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>💼 Freelance Jobs</h1>
          <button
            onClick={() => navigate('post_job')}
            style={{ marginLeft: 'auto', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 10, padding: '7px 14px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
          >
            + Post Job
          </button>
        </div>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search jobs…"
          style={{ width: '100%', background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '10px 14px', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', outline: 'none' }}
        />
      </div>

      {/* Category filter */}
      <div style={{ display: 'flex', gap: 8, padding: '12px 16px', overflowX: 'auto', scrollbarWidth: 'none' }}>
        {CATEGORIES.map(c => (
          <button
            key={c}
            onClick={() => setCat(c)}
            style={{
              background: cat === c ? '#2563eb' : '#1e293b',
              color: cat === c ? '#fff' : '#94a3b8',
              border: cat === c ? 'none' : '1px solid #334155',
              borderRadius: 20, padding: '6px 14px', fontSize: 12, fontWeight: 700,
              cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
            }}
          >{c}</button>
        ))}
      </div>

      <div style={{ padding: '0 16px' }}>
        {/* Sponsored jobs */}
        {sponsored.length > 0 && cat === 'All' && !search && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', letterSpacing: '0.08em', marginBottom: 8 }}>⭐ FEATURED</div>
            {sponsored.map(j => <JobCard key={j.id} job={j} sponsored />)}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#64748b' }}>Loading jobs…</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 0' }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>🔍</div>
            <div style={{ color: '#64748b', fontSize: 14 }}>No jobs found</div>
          </div>
        ) : (
          filtered.map(j => <JobCard key={j.id} job={j} />)
        )}
      </div>
    </div>
  )
}

function JobCard({ job, sponsored }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div
      onClick={() => setExpanded(!expanded)}
      style={{
        background: sponsored ? 'linear-gradient(135deg, #1e3a8a22, #1e293b)' : '#1e293b',
        border: sponsored ? '1px solid #2563eb55' : '1px solid #334155',
        borderRadius: 14, padding: 16, marginBottom: 10, cursor: 'pointer',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            {sponsored && <span style={{ fontSize: 10, background: '#1e3a8a', color: '#93c5fd', padding: '2px 6px', borderRadius: 999, fontWeight: 700 }}>FEATURED</span>}
            {job.badge && <span style={{ fontSize: 12 }}>{job.badge}</span>}
            <span style={{ fontSize: 10, background: '#1e293b', color: '#64748b', padding: '2px 8px', borderRadius: 999, border: '1px solid #334155' }}>{job.category || 'General'}</span>
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>{job.title}</div>
          <div style={{ fontSize: 12, color: '#64748b' }}>{job.company || 'Client'} · {job.location || 'Remote'}</div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: '#22c55e' }}>{job.budget || 'Negotiable'}</div>
          <div style={{ fontSize: 10, color: '#64748b', marginTop: 2 }}>{job.type || 'Fixed'}</div>
        </div>
      </div>

      {expanded && (
        <div style={{ marginTop: 12, borderTop: '1px solid #334155', paddingTop: 12 }}>
          <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6, margin: '0 0 12px' }}>{job.description}</p>
          {job.skills && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {job.skills.split(',').map(s => (
                <span key={s} style={{ fontSize: 11, background: '#0f172a', color: '#93c5fd', padding: '3px 8px', borderRadius: 6, border: '1px solid #1e3a8a' }}>{s.trim()}</span>
              ))}
            </div>
          )}
          {job.contact_email && (
            <div style={{ background: '#0f172a', borderRadius: 10, padding: '12px 14px' }}>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Apply via email</div>
              <div style={{ fontSize: 13, color: '#93c5fd', fontWeight: 600 }}>{job.contact_email}</div>
            </div>
          )}
          <div style={{ fontSize: 11, color: '#475569', marginTop: 8 }}>
            Posted: {job.posted_at ? new Date(job.posted_at).toLocaleDateString() : 'Recently'}
          </div>
        </div>
      )}
    </div>
  )
}
