'use client'
import { useEffect, useState } from 'react'
import { useApp } from '../../lib/context'
import { post } from '../../lib/api'

const EMPTY = {
  title: '', company_name: '', employer_name: '', category: 'Other',
  description: '', requirements: '', experience_level: 'Entry level',
  location: '', work_mode: 'Remote', eligible_countries: 'All countries',
  salary_min: '', salary_max: '', salary_currency: 'USD',
  employment_type: 'Full-time', application_method: 'email',
  application_value: '', deadline: '',
}

const fieldStyle = {
  width: '100%', boxSizing: 'border-box', background: '#0f172a',
  border: '1px solid #334155', borderRadius: 9, padding: 11,
  color: '#f1f5f9', fontSize: 13, marginTop: 6,
}
const labelStyle = { display: 'block', color: '#cbd5e1', fontSize: 12, fontWeight: 700, marginTop: 13 }

export default function PostJobPage() {
  const { user, navigate } = useApp()
  const [form, setForm] = useState(EMPTY)
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState('')
  const [message, setMessage] = useState('')

  async function loadJobs() {
    if (!user) { setLoading(false); return }
    const r = await post('/employer/jobs/list', {})
    if (r.ok) setJobs(r.jobs || [])
    else setMessage(r.error || 'Could not load your employer listings.')
    setLoading(false)
  }

  useEffect(() => { loadJobs() }, [user])

  function change(key, value) { setForm(current => ({ ...current, [key]: value })) }

  function editJob(job) {
    setEditing(job.id)
    setForm({ ...EMPTY, ...job, salary_min: job.salary_min ?? '', salary_max: job.salary_max ?? '' })
    setMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function submit(e) {
    e.preventDefault()
    if (!user) { navigate('login'); return }
    setSaving(true); setMessage('')
    const payload = { ...form }
    const r = await post(editing ? '/employer/jobs/update' : '/employer/jobs/create',
      editing ? { ...payload, id: editing } : payload)
    setSaving(false)
    if (!r.ok) { setMessage(r.error || 'The job could not be saved.'); return }
    setMessage(editing ? 'Your job listing has been updated.' : 'Your first free job listing is now published.')
    setForm(EMPTY); setEditing('')
    await loadJobs()
  }

  async function closeJob(job) {
    const r = await post('/employer/jobs/close', { id: job.id })
    if (!r.ok) { setMessage(r.error || 'Could not close this listing.'); return }
    setMessage('The listing has been closed.')
    await loadJobs()
  }

  if (!user) {
    return (
      <main style={{ minHeight: '100vh', background: '#0f172a', color: '#f1f5f9', padding: 24 }}>
        <button onClick={() => navigate('store')} style={{ background: 'none', border: 0, color: '#93c5fd' }}>← Services & Products</button>
        <div style={{ maxWidth: 520, margin: '70px auto', textAlign: 'center' }}>
          <h1 style={{ fontSize: 23 }}>Employer job centre</h1>
          <p style={{ color: '#94a3b8', lineHeight: 1.6 }}>Sign in to create and manage your company’s job listings.</p>
          <button onClick={() => navigate('login')} style={{ background: '#2563eb', color: '#fff', border: 0, borderRadius: 9, padding: '12px 20px', fontWeight: 800 }}>Sign in</button>
        </div>
      </main>
    )
  }

  return (
    <main style={{ minHeight: '100vh', background: '#0f172a', color: '#f1f5f9', padding: '18px 16px 110px' }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <button onClick={() => navigate('store')} style={{ background: 'none', border: 0, color: '#93c5fd', cursor: 'pointer', padding: '8px 0' }}>← Services & Products</button>
        <h1 style={{ fontSize: 23, fontWeight: 900, margin: '12px 0 6px' }}>Employer job centre</h1>
        <p style={{ color: '#94a3b8', fontSize: 13, lineHeight: 1.6, marginTop: 0 }}>Employers can publish a first job listing free, then manage their own listings here. Job seekers can browse active employer listings.</p>
        <form onSubmit={submit} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 16, marginTop: 18 }}>
          <h2 style={{ fontSize: 16, margin: '0 0 4px' }}>{editing ? 'Edit job listing' : 'Create a job listing'}</h2>
          <label style={labelStyle}>Job title<input required maxLength={150} value={form.title} onChange={e => change('title', e.target.value)} placeholder="e.g. Sales Representative" style={fieldStyle} /></label>
          <label style={labelStyle}>Company name<input required maxLength={120} value={form.company_name} onChange={e => change('company_name', e.target.value)} style={fieldStyle} /></label>
          <label style={labelStyle}>Employer / contact name<input required maxLength={120} value={form.employer_name} onChange={e => change('employer_name', e.target.value)} style={fieldStyle} /></label>
          <label style={labelStyle}>Job category<select value={form.category} onChange={e => change('category', e.target.value)} style={fieldStyle}>{['Other','Technology','Marketing','Sales','Finance','Agriculture','Education','Design','Customer Support','Operations','Healthcare','Hospitality'].map(x => <option key={x}>{x}</option>)}</select></label>
          <label style={labelStyle}>Job description<textarea required minLength={20} maxLength={5000} rows={5} value={form.description} onChange={e => change('description', e.target.value)} placeholder="Describe the role and responsibilities…" style={{ ...fieldStyle, resize: 'vertical' }} /></label>
          <label style={labelStyle}>Requirements<textarea rows={3} maxLength={4000} value={form.requirements} onChange={e => change('requirements', e.target.value)} placeholder="Skills, qualifications and experience…" style={{ ...fieldStyle, resize: 'vertical' }} /></label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 10 }}>
            <label style={labelStyle}>Experience level<select value={form.experience_level} onChange={e => change('experience_level', e.target.value)} style={fieldStyle}>{['Entry level','1–2 years','3–5 years','5+ years','Any experience'].map(x => <option key={x}>{x}</option>)}</select></label>
            <label style={labelStyle}>Employment type<select value={form.employment_type} onChange={e => change('employment_type', e.target.value)} style={fieldStyle}>{['Full-time','Part-time','Contract','Temporary','Internship','Freelance'].map(x => <option key={x}>{x}</option>)}</select></label>
            <label style={labelStyle}>Work mode<select value={form.work_mode} onChange={e => change('work_mode', e.target.value)} style={fieldStyle}>{['Remote','Hybrid','On-site'].map(x => <option key={x}>{x}</option>)}</select></label>
            <label style={labelStyle}>Location<input value={form.location} onChange={e => change('location', e.target.value)} placeholder="City / country or Remote" style={fieldStyle} /></label>
          </div>
          <label style={labelStyle}>Eligible countries<input value={form.eligible_countries} onChange={e => change('eligible_countries', e.target.value)} placeholder="All countries or list countries" style={fieldStyle} /></label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', gap: 10 }}>
            <label style={labelStyle}>Minimum salary<input type="number" min="0" value={form.salary_min} onChange={e => change('salary_min', e.target.value)} style={fieldStyle} /></label>
            <label style={labelStyle}>Maximum salary<input type="number" min="0" value={form.salary_max} onChange={e => change('salary_max', e.target.value)} style={fieldStyle} /></label>
            <label style={labelStyle}>Salary currency<select value={form.salary_currency} onChange={e => change('salary_currency', e.target.value)} style={fieldStyle}>{['USD','KES','EUR','GBP','CAD','AUD'].map(x => <option key={x}>{x}</option>)}</select></label>
            <label style={labelStyle}>Application deadline<input type="date" value={form.deadline || ''} onChange={e => change('deadline', e.target.value)} style={fieldStyle} /></label>
          </div>
          <label style={labelStyle}>How should candidates apply?<select value={form.application_method} onChange={e => change('application_method', e.target.value)} style={fieldStyle}><option value="email">By email</option><option value="external">External application link</option></select></label>
          <label style={labelStyle}>{form.application_method === 'email' ? 'Application email' : 'Application URL'}<input required value={form.application_value} onChange={e => change('application_value', e.target.value)} placeholder={form.application_method === 'email' ? 'jobs@company.com' : 'https://company.com/apply'} style={fieldStyle} /></label>
          <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
            <button disabled={saving} type="submit" style={{ flex: 1, background: '#2563eb', color: '#fff', border: 0, borderRadius: 9, padding: 12, fontWeight: 800, cursor: 'pointer' }}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Publish first free listing'}</button>
            {editing && <button type="button" onClick={() => { setEditing(''); setForm(EMPTY) }} style={{ background: '#334155', color: '#fff', border: 0, borderRadius: 9, padding: '12px 16px' }}>Cancel</button>}
          </div>
        </form>

        {message && <div role="status" style={{ background: '#172554', border: '1px solid #1d4ed8', color: '#bfdbfe', borderRadius: 10, padding: 12, marginTop: 14, fontSize: 13 }}>{message}</div>}

        <section style={{ marginTop: 24 }}>
          <h2 style={{ fontSize: 17 }}>Your job listings</h2>
          {loading ? <p style={{ color: '#94a3b8' }}>Loading your listings…</p> : jobs.length === 0 ? <p style={{ color: '#94a3b8', fontSize: 13 }}>You have not published a job yet.</p> : jobs.map(job => (
            <article key={job.id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 14, marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <strong>{job.title}</strong><span style={{ color: job.status === 'active' ? '#86efac' : '#fbbf24', fontSize: 11 }}>{job.status}</span>
              </div>
              <div style={{ color: '#94a3b8', fontSize: 12, marginTop: 5 }}>{job.company_name} · {job.location || job.work_mode}</div>
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <button onClick={() => editJob(job)} style={{ background: '#334155', color: '#fff', border: 0, borderRadius: 8, padding: '8px 12px', fontWeight: 700 }}>Edit</button>
                {job.status === 'active' && <button onClick={() => closeJob(job)} style={{ background: '#7f1d1d', color: '#fff', border: 0, borderRadius: 8, padding: '8px 12px', fontWeight: 700 }}>Close listing</button>}
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  )
}
