import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../store'
import { CATEGORIES, categoriesFor } from '../data'
import { ReportRow, StatusOptions } from '../components/Bits'

export default function Issues() {
  const { user, org, list } = useApp()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [cat, setCat] = useState('')
  const [status, setStatus] = useState('')
  const [show, setShow] = useState('all')
  const [sort, setSort] = useState('votes')
  const [trackId, setTrackId] = useState('')
  const [trackError, setTrackError] = useState('')

  const shown = list
    .filter(
      (r) =>
        (show === 'all' || r.by === user.email) &&
        (!cat || r.cat === cat) &&
        (status === '' || r.status === +status) &&
        (!search || (r.title + r.area + r.room).toLowerCase().includes(search.toLowerCase()))
    )
    .sort(
      sort === 'new' ? (a, b) => b.t - a.t : sort === 'old' ? (a, b) => a.t - b.t : (a, b) => b.voters.length - a.voters.length
    )

  const track = (e) => {
    e.preventDefault()
    const id = trackId.trim().toUpperCase()
    if (list.some((r) => r.id === id)) navigate(`/issues/${id}`)
    else setTrackError(`No report found with ID ${id || '(empty)'}`)
  }

  return (
    <>
      <div className="ph">
        <div>
          <h1>Issues</h1>
          <p className="mut">Your reports and the common-area issues in {org.name}. Room issues from others stay private.</p>
        </div>
        <form className="trk" onSubmit={track}>
          <input value={trackId} onChange={(e) => { setTrackId(e.target.value); setTrackError('') }} placeholder="Track by ID, e.g. UX-1001" aria-label="Report ID" />
          <button className="btn">Track</button>
        </form>
      </div>
      {trackError && <p className="err" role="alert" style={{ marginTop: -12, marginBottom: 12 }}>{trackError}</p>}
      <div className="flt">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, room or area" aria-label="Search" />
        <select value={show} onChange={(e) => setShow(e.target.value)} aria-label="Show">
          <option value="all">All visible</option>
          <option value="mine">My reports</option>
        </select>
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {categoriesFor(org).map((c) => <option key={c} value={c}>{CATEGORIES[c][0]}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option value="">All statuses</option>
          <StatusOptions />
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="votes">Most supported</option>
          <option value="new">Newest</option>
          <option value="old">Oldest</option>
        </select>
      </div>
      <p className="sub cnt">{shown.length} of {list.length} reports</p>
      {shown.length ? shown.map((r) => <ReportRow key={r.id} r={r} />) : <p className="empty">No reports match these filters.</p>}
    </>
  )
}
