import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../store'
import { Badge, VoteButton, StatusOptions } from '../components'
import { T, ST, fmt } from '../data'

export default function Detail() {
  const { id } = useParams()
  const { user, reports, setStatus } = useStore()
  const [s, setS] = useState(null)
  const [note, setNote] = useState('')
  const r = reports.find(x => x.id === id)
  const au = user.role === 'authority'

  if (!r) return <p className="empty">Report not found. <Link to="/community">Back to community reports</Link></p>

  const save = e => {
    e.preventDefault()
    setStatus(r.id, s ?? r.status, note.trim())
    setS(null)
    setNote('')
  }

  return (
    <>
      <Link className="back" to={au ? '/authority' : '/community'}>&larr; {au ? 'Authority dashboard' : 'Community reports'}</Link>
      <div className="ph">
        <div><span className="id">{r.id}</span><h1>{r.title}</h1></div>
        <Badge n={r.status} />
      </div>
      <div className="steps">
        {ST.map((name, i) => <span key={name} className={i <= r.status ? 'on' : ''}>{name}</span>)}
      </div>
      <div className="two d">
        <section>
          <h2>Details</h2>
          <dl>
            <dt>Type</dt><dd>{T[r.type][0]} ({T[r.type][1]})</dd>
            <dt>Department</dt><dd>{T[r.type][2]}</dd>
            <dt>Location</dt><dd>{r.loc}</dd>
            <dt>Reported by</dt><dd>{r.byName}</dd>
            <dt>Reported on</dt><dd>{fmt(r.t)}</dd>
          </dl>
          <p>{r.desc}</p>
          <VoteButton r={r} />
        </section>
        <section>
          <h2>Timeline</h2>
          <ol className="tl">
            {r.hist.map((h, i) => (
              <li key={i}><b>{ST[h.s]}</b><span>{fmt(h.t)}</span>{h.note && <p>{h.note}</p>}</li>
            ))}
          </ol>
          {au && (
            <form onSubmit={save}>
              <h2>Update status</h2>
              <label style={{ marginTop: 12 }}>Status
                <select value={s ?? r.status} onChange={e => setS(+e.target.value)}><StatusOptions /></select>
              </label>
              <label>Note for residents (optional)
                <textarea rows={2} maxLength={160} value={note} onChange={e => setNote(e.target.value)} />
              </label>
              <button className="btn p">Save update</button>
            </form>
          )}
        </section>
      </div>
    </>
  )
}
