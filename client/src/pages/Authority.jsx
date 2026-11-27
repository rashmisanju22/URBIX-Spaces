import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { StatusOptions } from '../components'
import { T, DEPT, ago, overdue } from '../data'

export default function Authority() {
  const { reports, setStatus } = useStore()
  const [dept, setDept] = useState('')
  const [st, setSt] = useState('')

  const list = reports
    .filter(r => (!dept || T[r.type][2] === dept) && (st === '' || r.status === +st))
    .sort((a, b) => overdue(b) - overdue(a) || b.voters.length - a.voters.length || a.t - b.t)

  return (
    <>
      <div className="ph"><div><h1>Authority dashboard</h1><p className="mut">Overdue and most upvoted reports come first. Every status change is logged and visible to residents.</p></div></div>
      <div className="flt">
        <select value={dept} onChange={e => setDept(e.target.value)} aria-label="Department">
          <option value="">All departments</option>
          {DEPT.map(d => <option key={d}>{d}</option>)}
        </select>
        <select value={st} onChange={e => setSt(e.target.value)} aria-label="Status">
          <option value="">All statuses</option>
          <StatusOptions />
        </select>
      </div>
      <div className="arow h"><span>ID</span><span>Issue</span><span>Department</span><span>Age</span><span>Upvotes</span><span>Status</span></div>
      {list.length ? list.map(r => (
        <div className="arow" key={r.id}>
          <span className="id">{r.id}</span>
          <div>
            <Link className="rt" to={`/community/${r.id}`}>{r.title}</Link>
            <div className="sub">{r.loc}</div>
          </div>
          <span>{T[r.type][2]}</span>
          <span>{ago(r.t)}{overdue(r) && <em className="od">Overdue</em>}</span>
          <span>{r.voters.length}</span>
          <select value={r.status} onChange={e => setStatus(r.id, +e.target.value)} aria-label={`Status of ${r.id}`}>
            <StatusOptions />
          </select>
        </div>
      )) : <p className="empty">No reports in this view.</p>}
    </>
  )
}
