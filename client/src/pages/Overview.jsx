import { Link } from 'react-router-dom'
import { useApp } from '../store'
import { isOverdue } from '../data'
import { ReportRow } from '../components/Bits'

export default function Overview() {
  const { user, org, staff, list } = useApp()
  const open = list.filter((r) => r.status < 3)
  const count = (status) => list.filter((r) => r.status === status).length
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  if (staff) {
    const floors = Array.from({ length: org.floors }, (_, i) => [i + 1, open.filter((r) => r.floor === i + 1).length])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
    const max = Math.max(1, ...floors.map((f) => f[1]))
    const attention = [...open]
      .sort((a, b) => isOverdue(b) - isOverdue(a) || b.urgent - a.urgent || a.t - b.t)
      .slice(0, 4)
    const figs = [
      ['New, not assigned', count(0)],
      ['In progress', count(1) + count(2)],
      ['Overdue or urgent', open.filter((r) => isOverdue(r) || r.urgent).length],
      ['Awaiting confirmation', count(3)],
    ]
    return (
      <>
        <div className="ph">
          <div>
            <h1>{greeting}, {user.name.split(' ').pop()}</h1>
            <p className="mut">Open issues in {org.name}, most urgent first.</p>
          </div>
        </div>
        <div className="figs">
          {figs.map(([label, n]) => <div key={label}><b>{n}</b><span>{label}</span></div>)}
        </div>
        <div className="two">
          <section>
            <h2>Needs attention</h2>
            {attention.length ? attention.map((r) => <ReportRow key={r.id} r={r} />) : <p className="empty">No open issues.</p>}
          </section>
          <section>
            <h2>Floors with the most open issues</h2>
            {floors.map(([floor, n]) => (
              <div className="row" key={floor}>
                <div style={{ flex: 1 }}>
                  <Link className="rt" to="/floors">Floor {floor}</Link>
                  <div className="bar2"><i style={{ width: `${(n / max) * 100}%` }} /></div>
                </div>
                <b>{n}</b>
              </div>
            ))}
          </section>
        </div>
      </>
    )
  }

  const mine = list.filter((r) => r.by === user.email)
  const awaiting = mine.filter((r) => r.status === 3)
  const shared = open.filter((r) => r.common).sort((a, b) => b.voters.length - a.voters.length).slice(0, 4)
  const figs = [
    ['Your open reports', mine.filter((r) => r.status < 3).length],
    ['Waiting for your confirmation', awaiting.length],
    ['Open shared issues', open.filter((r) => r.common).length],
  ]
  return (
    <>
      <div className="ph">
        <div>
          <h1>{greeting}, {user.name.split(' ')[0]}</h1>
          <p className="mut">Report problems in {org.name} and follow them until they are fixed.</p>
        </div>
        <Link className="btn p" to="/report">Report an issue</Link>
      </div>
      {awaiting.length > 0 && (
        <div className="note">
          {awaiting.length === 1 ? 'One of your reports is marked fixed.' : `${awaiting.length} of your reports are marked fixed.`}{' '}
          <Link to={`/issues/${awaiting[0].id}`}>Confirm that it is resolved</Link>.
        </div>
      )}
      <div className="figs">
        {figs.map(([label, n]) => <div key={label}><b>{n}</b><span>{label}</span></div>)}
      </div>
      <div className="two">
        <section>
          <h2>Your recent reports</h2>
          {mine.length
            ? [...mine].sort((a, b) => b.t - a.t).slice(0, 4).map((r) => <ReportRow key={r.id} r={r} />)
            : <p className="empty">You have not reported anything yet. <Link to="/report">Report an issue</Link>.</p>}
        </section>
        <section>
          <h2>Shared issues that need support</h2>
          {shared.length ? shared.map((r) => <ReportRow key={r.id} r={r} />) : <p className="empty">No open shared issues.</p>}
        </section>
      </div>
    </>
  )
}
