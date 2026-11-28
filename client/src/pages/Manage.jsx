import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../store'
import { CATEGORIES, categoriesFor, locationText, timeAgo, isOverdue } from '../data'
import { StatusOptions, UrgentTag } from '../components/Bits'

export default function Manage() {
  const { org, list, setStatus } = useApp()
  const [search, setSearch] = useState('')
  const [floor, setFloor] = useState('')
  const [cat, setCat] = useState('')
  const [status, setStatusFilter] = useState('')

  // Overdue first, then urgent, then oldest.
  const rows = list
    .filter(
      (r) =>
        (!floor || r.floor === +floor) &&
        (!cat || r.cat === cat) &&
        (status === '' || r.status === +status) &&
        (!search || (r.title + r.area + r.room).toLowerCase().includes(search.toLowerCase()))
    )
    .sort((a, b) => isOverdue(b) - isOverdue(a) || b.urgent - a.urgent || a.t - b.t)

  return (
    <>
      <div className="ph">
        <div>
          <h1>Manage reports</h1>
          <p className="mut">Overdue and urgent reports come first. Every change is logged on the report's timeline.</p>
        </div>
      </div>
      <div className="flt">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, room or area" aria-label="Search" />
        <select value={floor} onChange={(e) => setFloor(e.target.value)} aria-label="Floor">
          <option value="">All floors</option>
          {Array.from({ length: org.floors }, (_, i) => <option key={i} value={i + 1}>Floor {i + 1}</option>)}
        </select>
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {categoriesFor(org).map((c) => <option key={c} value={c}>{CATEGORIES[c][0]}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Status">
          <option value="">All statuses</option>
          <StatusOptions />
        </select>
      </div>
      <div className="arow h">
        <span>ID</span><span>Issue</span><span>Location</span><span>Team</span><span>Age</span><span>Status</span>
      </div>
      {rows.length ? rows.map((r) => (
        <div className="arow" key={r.id}>
          <span className="id">{r.id}</span>
          <div>
            <Link className="rt" to={`/issues/${r.id}`}>{r.title}</Link>
            {r.urgent && <UrgentTag />}
            <div className="sub">{CATEGORIES[r.cat][0]}{r.assignee && ` · ${r.assignee}`}</div>
          </div>
          <span>{locationText(r, org)}</span>
          <span>{CATEGORIES[r.cat][1]}</span>
          <span>{timeAgo(r.t)}{isOverdue(r) && <em className="od">Overdue</em>}</span>
          <select value={r.status} disabled={r.status === 4} onChange={(e) => setStatus(r.id, +e.target.value)} aria-label={`Status of ${r.id}`}>
            <StatusOptions upTo={r.status === 4 ? 5 : 4} />
          </select>
        </div>
      )) : <p className="empty">No reports in this view.</p>}
    </>
  )
}
