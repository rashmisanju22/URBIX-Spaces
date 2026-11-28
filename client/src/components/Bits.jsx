// Small pieces used on several pages.
import { Link } from 'react-router-dom'
import { useApp } from '../store'
import { STATUSES, CATEGORIES, locationText, timeAgo, isOverdue } from '../data'

export const StatusBadge = ({ n }) => <span className={`bd s${n}`}>{STATUSES[n]}</span>

export const UrgentTag = () => <span className="urg">Urgent</span>

// <option> list of statuses, from "Reported" up to the given count.
export const StatusOptions = ({ upTo = STATUSES.length }) =>
  STATUSES.slice(0, upTo).map((s, i) => (
    <option key={s} value={i}>
      {s}
    </option>
  ))

export function VoteButton({ r }) {
  const { user, vote } = useApp()
  const on = r.voters.includes(user.email)
  return (
    <button className={`vote${on ? ' on' : ''}`} onClick={() => vote(r.id)} aria-pressed={on}>
      <i className="ar"></i>
      {on ? 'You too' : 'Me too'} · {r.voters.length}
    </button>
  )
}

export function ReportRow({ r }) {
  const { org } = useApp()
  return (
    <div className="row">
      <div className="rm">
        <span className="id">{r.id}</span>
        <Link className="rt" to={`/issues/${r.id}`}>
          {r.title}
        </Link>
        {r.urgent && <UrgentTag />}
        <div className="sub">
          {CATEGORIES[r.cat][0]} · {locationText(r, org)} · {timeAgo(r.t)}
        </div>
      </div>
      <div className="rr">
        <StatusBadge n={r.status} />
        {isOverdue(r) && <em className="od">Overdue</em>}
        {r.common && <VoteButton r={r} />}
      </div>
    </div>
  )
}
