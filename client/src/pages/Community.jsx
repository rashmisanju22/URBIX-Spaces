import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { ReportRow, StatusOptions } from '../components'
import { T } from '../data'

export default function Community() {
  const { reports } = useStore()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [type, setType] = useState('')
  const [st, setSt] = useState('')
  const [sort, setSort] = useState('votes')
  const [trackId, setTrackId] = useState('')
  const [msg, setMsg] = useState('')

  const list = reports
    .filter(r => (!type || r.type === type) && (st === '' || r.status === +st) &&
      (!q || (r.title + r.loc).toLowerCase().includes(q.toLowerCase())))
    .sort(sort === 'new' ? (a, b) => b.t - a.t : sort === 'old' ? (a, b) => a.t - b.t : (a, b) => b.voters.length - a.voters.length)

  const track = e => {
    e.preventDefault()
    const id = trackId.trim().toUpperCase()
    if (reports.some(r => r.id === id)) navigate(`/community/${id}`)
    else setMsg(`No report found with ID ${id || '(empty)'}`)
  }

  return (
    <>
      <div className="ph">
        <div><h1>Community reports</h1><p className="mut">Issues reported by residents. Upvote the ones that affect you too.</p></div>
        <form className="trk" onSubmit={track}>
          <input value={trackId} onChange={e => { setTrackId(e.target.value); setMsg('') }} placeholder="Track by ID, e.g. UX-1001" aria-label="Report ID" />
          <button className="btn">Track</button>
        </form>
      </div>
      {msg && <p className="err" role="alert" style={{ marginTop: -12, marginBottom: 12 }}>{msg}</p>}
      <div className="flt">
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search title or location" aria-label="Search" />
        <select value={type} onChange={e => setType(e.target.value)} aria-label="Type">
          <option value="">All types</option>
          {Object.keys(T).map(k => <option key={k} value={k}>{T[k][0]}</option>)}
        </select>
        <select value={st} onChange={e => setSt(e.target.value)} aria-label="Status">
          <option value="">All statuses</option>
          <StatusOptions />
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort">
          <option value="votes">Most upvoted</option>
          <option value="new">Newest</option>
          <option value="old">Oldest</option>
        </select>
      </div>
      <p className="sub cnt">{list.length} of {reports.length} reports</p>
      {list.length ? list.map(r => <ReportRow key={r.id} r={r} />) : <p className="empty">No reports match these filters.</p>}
    </>
  )
}
