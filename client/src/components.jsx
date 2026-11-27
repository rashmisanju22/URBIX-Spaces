import { Link } from 'react-router-dom'
import { useStore } from './store'
import { T, ST, ago } from './data'

export const Badge = ({ n }) => <span className={`bd s${n}`}>{ST[n]}</span>

export function VoteButton({ r }) {
  const { user, vote } = useStore()
  const on = r.voters.includes(user.email)
  return (
    <button className={`vote${on ? ' on' : ''}`} onClick={() => vote(r.id)} aria-pressed={on}>
      <i className="ar" />
      {on ? 'Upvoted' : 'Upvote'} · {r.voters.length}
    </button>
  )
}

export function ReportRow({ r }) {
  return (
    <div className="row">
      <div className="rm">
        <span className="id">{r.id}</span>
        <Link className="rt" to={`/community/${r.id}`}>{r.title}</Link>
        <div className="sub">{T[r.type][0]} · {r.loc} · {ago(r.t)}</div>
      </div>
      <div className="rr">
        <Badge n={r.status} />
        <VoteButton r={r} />
      </div>
    </div>
  )
}

export const StatusOptions = () =>
  ST.map((s, i) => <option key={s} value={i}>{s}</option>)
