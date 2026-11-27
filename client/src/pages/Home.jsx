import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { ReportRow } from '../components'
import { overdue } from '../data'

export default function Home() {
  const { user, reports } = useStore()
  const au = user.role === 'authority'
  const mine = reports.filter(r => r.by === user.email)
  const open = reports.filter(r => r.status < 3)
  const count = n => reports.filter(r => r.status === n).length

  const figures = au
    ? [['Awaiting acknowledgement', count(0)], ['In progress', count(2)], ['Overdue (3+ days)', reports.filter(overdue).length], ['Resolved', count(3)]]
    : [['Your open reports', mine.filter(r => r.status < 3).length], ['Your resolved reports', mine.filter(r => r.status === 3).length], ['Open in community', open.length]]

  const left = (au
    ? [...open].sort((a, b) => overdue(b) - overdue(a) || a.t - b.t)
    : [...mine].sort((a, b) => b.t - a.t)
  ).slice(0, 4)
  const top = [...open].sort((a, b) => b.voters.length - a.voters.length).slice(0, 4)
  const h = new Date().getHours()

  return (
    <>
      <div className="ph">
        <div>
          <h1>{h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'}, {user.name.split(' ')[0]}</h1>
          <p className="mut">{au ? 'Open reports across all departments, oldest first.' : 'Follow your reports and see what the community wants fixed.'}</p>
        </div>
        {!au && <Link className="btn p" to="/report">Report an issue</Link>}
      </div>
      <div className="figs">
        {figures.map(([label, n]) => <div key={label}><b>{n}</b><span>{label}</span></div>)}
      </div>
      <div className="two">
        <section>
          <h2>{au ? 'Needs attention' : 'Your recent reports'}</h2>
          {left.length
            ? left.map(r => <ReportRow key={r.id} r={r} />)
            : <p className="empty">You have not filed a report yet. <Link to="/report">Report the first issue</Link>.</p>}
        </section>
        <section>
          <h2>Most upvoted open issues</h2>
          {top.map(r => <ReportRow key={r.id} r={r} />)}
        </section>
      </div>
    </>
  )
}
