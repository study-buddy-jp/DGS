'use client'
import { useApp } from '../../lib/context'

export default function PostJobPage() {
  const { navigate } = useApp()
  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', color: '#f1f5f9', padding: 24, paddingBottom: 100 }}>
      <button onClick={() => navigate('jobs')} style={{ background: 'none', border: 0, color: '#93c5fd', cursor: 'pointer', fontSize: 14 }}>← Back to jobs</button>
      <div style={{ maxWidth: 520, margin: '64px auto', textAlign: 'center' }}>
        <div style={{ fontSize: 44, marginBottom: 12 }}>📢</div>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>Job posting is not available in DGS yet</h1>
        <p style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.7 }}>The original Skills Academy backend provides a job board for browsing opportunities, but it does not provide the public /jobs/post endpoint this form previously called. We have disabled the misleading form rather than report jobs as posted when they were not.</p>
        <button onClick={() => navigate('jobs')} style={{ marginTop: 18, background: '#2563eb', color: '#fff', border: 0, borderRadius: 10, padding: '12px 20px', fontWeight: 700, cursor: 'pointer' }}>Browse available jobs</button>
      </div>
    </div>
  )
}
