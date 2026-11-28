import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../store'
import { STATUSES, CATEGORIES, locationText, formatDate, isOverdue } from '../data'
import { StatusBadge, StatusOptions, UrgentTag, VoteButton } from '../components/Bits'

export default function IssueDetail() {
  const { id } = useParams()
  const { user, org, staff, list, setStatus, confirmFix } = useApp()
  const [newStatus, setNewStatus] = useState(null)
  const [assignee, setAssignee] = useState('')
  const [note, setNote] = useState('')

  const r = list.find((x) => x.id === id)
  if (!r) {
    return (
      <p className="empty">
        Report not found, or you do not have access to it. <Link to="/">Back to overview</Link>
      </p>
    )
  }
  const mine = r.by === user.email

  const save = (e) => {
    e.preventDefault()
    setStatus(r.id, newStatus ?? r.status, note.trim(), assignee)
    setNewStatus(null)
    setNote('')
    setAssignee('')
  }

  return (
    <>
      <Link className="back" to={staff ? '/manage' : '/issues'}>← {staff ? 'Manage reports' : 'Issues'}</Link>
      <div className="ph">
        <div>
          <span className="id">{r.id}</span>
          <h1>{r.title}{r.urgent && <UrgentTag />}</h1>
        </div>
        <StatusBadge n={r.status} />
      </div>
      <div className="steps">
        {STATUSES.map((s, i) => <span key={s} className={i <= r.status ? 'on' : ''}>{s}</span>)}
      </div>

      {mine && r.status === 3 && (
        <div className="note">
          <b>This report is marked fixed.</b> Is the problem actually resolved?
          <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
            <button className="btn p" onClick={() => confirmFix(r.id, true)}>Yes, it is fixed</button>
            <button className="btn" onClick={() => confirmFix(r.id, false)}>No, still not fixed</button>
          </div>
        </div>
      )}

      <div className="two d">
        <section>
          <h2>Details</h2>
          <dl>
            <dt>Category</dt><dd>{CATEGORIES[r.cat][0]}</dd>
            <dt>Team</dt><dd>{CATEGORIES[r.cat][1]}</dd>
            <dt>Location</dt><dd>{locationText(r, org)}</dd>
            <dt>Assigned to</dt><dd>{r.assignee || 'Not assigned yet'}</dd>
            <dt>Reported by</dt><dd>{r.byName}</dd>
            <dt>Reported on</dt><dd>{formatDate(r.t)}{isOverdue(r) && <em className="od">Overdue</em>}</dd>
            <dt>Visibility</dt><dd>{r.common ? 'Everyone in this space' : 'Reporter and facility team only'}</dd>
          </dl>
          <p>{r.desc}</p>
          {r.common && <VoteButton r={r} />}
        </section>
        <section>
          <h2>Timeline</h2>
          <ol className="tl">
            {r.hist.map((h, i) => (
              <li key={i}>
                <b>{STATUSES[h.s]}</b>
                <span>{formatDate(h.t)}</span>
                {h.note && <p>{h.note}</p>}
              </li>
            ))}
          </ol>
          {staff && r.status < 4 && (
            <form onSubmit={save}>
              <h2>Update report</h2>
              <label style={{ marginTop: 12 }}>Status
                <select value={newStatus ?? r.status} onChange={(e) => setNewStatus(+e.target.value)}>
                  <StatusOptions upTo={4} />
                </select>
              </label>
              <label>Assign to (person or team)
                <input value={assignee} onChange={(e) => setAssignee(e.target.value)} placeholder={r.assignee || 'For example Suresh (electrician)'} />
              </label>
              <label>Note (optional)
                <textarea rows={2} maxLength={160} value={note} onChange={(e) => setNote(e.target.value)} />
              </label>
              <button className="btn p">Save update</button>
            </form>
          )}
        </section>
      </div>
    </>
  )
}
