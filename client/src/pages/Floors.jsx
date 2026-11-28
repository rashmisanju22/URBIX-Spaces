import { useState } from 'react'
import { useApp } from '../store'
import { SPACE_TYPES, OCCUPANCY_LABELS, roomsOnFloor, isOverdue } from '../data'
import { ReportRow } from '../components/Bits'

export default function Floors() {
  const { org, list, setOcc } = useApp()
  const [floor, setFloor] = useState(1)
  const [selected, setSelected] = useState(null)
  const unit = SPACE_TYPES[org.type].unit

  const open = list.filter((r) => r.status < 3)
  const rooms = roomsOnFloor(org, floor)
  const occupancy = (room) => org.occ[room] || 'occupied'
  const countOf = (state) => rooms.filter((room) => occupancy(room) === state).length
  const commonOpen = open.filter((r) => r.floor === floor && r.common)
  const roomReports = selected ? list.filter((r) => r.room === selected).sort((a, b) => b.t - a.t) : []

  return (
    <>
      <div className="ph">
        <div>
          <h1>Floor view</h1>
          <p className="mut">See which rooms have open issues, and manage occupancy for each room.</p>
        </div>
      </div>
      <div className="tabs fx" role="tablist">
        {Array.from({ length: org.floors }, (_, i) => i + 1).map((f) => (
          <button key={f} role="tab" aria-selected={f === floor} onClick={() => { setFloor(f); setSelected(null) }}>
            Floor {f} ({open.filter((r) => r.floor === f).length})
          </button>
        ))}
      </div>
      <div className="fh">
        <p className="sub">{countOf('occupied')} occupied · {countOf('vacant')} vacant · {countOf('maint')} under maintenance</p>
        <div className="lg2">
          <span>Amber edge: open issue</span>
          <span>Red edge: urgent or overdue</span>
          <span>Dashed: vacant</span>
        </div>
      </div>
      <div className="fl">
        {rooms.map((room) => {
          const roomOpen = open.filter((r) => r.room === room)
          const hot = roomOpen.some((r) => r.urgent || isOverdue(r))
          const state = occupancy(room)
          const cls = `cell${state === 'vacant' ? ' v' : state === 'maint' ? ' m' : ''}${hot ? ' u' : roomOpen.length ? ' o' : ''}${selected === room ? ' sel' : ''}`
          return (
            <button key={room} className={cls} onClick={() => setSelected(room)} aria-label={`${unit} ${room}, ${OCCUPANCY_LABELS[state]}, ${roomOpen.length} open issues`}>
              <b>{room}</b>
              <span>{OCCUPANCY_LABELS[state]}</span><br />
              <span>{roomOpen.length ? `${roomOpen.length} open` : 'No issues'}</span>
            </button>
          )
        })}
      </div>
      {selected ? (
        <section>
          <h2>{unit} {selected}</h2>
          <label style={{ marginTop: 12, maxWidth: 260 }}>Occupancy
            <select value={occupancy(selected)} onChange={(e) => setOcc(selected, e.target.value)}>
              {Object.entries(OCCUPANCY_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          {roomReports.length ? roomReports.map((r) => <ReportRow key={r.id} r={r} />) : <p className="empty">No reports for this {unit.toLowerCase()}.</p>}
        </section>
      ) : (
        <section>
          <h2>Common areas on floor {floor}</h2>
          {commonOpen.length
            ? commonOpen.map((r) => <ReportRow key={r.id} r={r} />)
            : <p className="empty">No open common-area issues. Select a {unit.toLowerCase()} above to see its reports.</p>}
        </section>
      )}
    </>
  )
}
