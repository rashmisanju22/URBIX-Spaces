import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../store'
import { SPACE_TYPES, CATEGORIES, COMMON_AREAS, categoriesFor, roomNumber, roomsOnFloor } from '../data'

export default function Report() {
  const { user, org, addReport } = useApp()
  const navigate = useNavigate()
  const unit = SPACE_TYPES[org.type].unit
  // Pre-fill the floor and room from the user's profile, if it is valid for this building.
  const hasRoom = user.room && roomsOnFloor(org, Math.floor(+user.room / 100)).includes(user.room)
  const [form, setForm] = useState({
    cat: categoriesFor(org)[0], title: '', desc: '',
    floor: hasRoom ? Math.floor(+user.room / 100) : 1,
    mode: 'room',
    room: hasRoom ? user.room : roomNumber(1, 1),
    area: COMMON_AREAS[0],
    urgent: false,
  })
  const [errors, setErrors] = useState({})

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const setFloor = (e) => setForm({ ...form, floor: +e.target.value, room: roomNumber(+e.target.value, 1) })

  const submit = (e) => {
    e.preventDefault()
    const err = {}
    if (form.title.trim().length < 5) err.title = 'Enter a title of at least 5 characters.'
    if (form.desc.trim().length < 15) err.desc = 'Describe the issue in at least 15 characters.'
    setErrors(err)
    if (Object.keys(err).length) return
    const id = addReport({
      cat: form.cat,
      title: form.title.trim(),
      desc: form.desc.trim(),
      floor: form.floor,
      urgent: form.urgent,
      common: form.mode === 'area',
      room: form.mode === 'room' ? form.room : '',
      area: form.mode === 'area' ? form.area : '',
    })
    navigate(`/issues/${id}`)
  }

  return (
    <>
      <div className="ph">
        <div>
          <h1>Report an issue</h1>
          <p className="mut">Tell us where it is and what is wrong.</p>
        </div>
      </div>
      <div className="two f">
        <form onSubmit={submit} noValidate>
          <label>Category
            <select value={form.cat} onChange={set('cat')}>
              {categoriesFor(org).map((c) => <option key={c} value={c}>{CATEGORIES[c][0]}</option>)}
            </select>
          </label>
          <label>Floor
            <select value={form.floor} onChange={setFloor}>
              {Array.from({ length: org.floors }, (_, i) => <option key={i} value={i + 1}>Floor {i + 1}</option>)}
            </select>
          </label>
          <div className="seg">
            <button type="button" aria-pressed={form.mode === 'room'} onClick={() => setForm({ ...form, mode: 'room' })}>A specific {unit.toLowerCase()}</button>
            <button type="button" aria-pressed={form.mode === 'area'} onClick={() => setForm({ ...form, mode: 'area' })}>A common area</button>
          </div>
          {form.mode === 'room' ? (
            <label>{unit} number
              <select value={form.room} onChange={set('room')}>
                {roomsOnFloor(org, form.floor).map((r) => <option key={r}>{r}</option>)}
              </select>
            </label>
          ) : (
            <label>Common area
              <select value={form.area} onChange={set('area')}>
                {COMMON_AREAS.map((a) => <option key={a}>{a}</option>)}
              </select>
            </label>
          )}
          <label>Title
            <input value={form.title} onChange={set('title')} maxLength={80} placeholder="Short summary of the problem" />
            <span className="err">{errors.title}</span>
          </label>
          <label>Description
            <textarea rows={4} value={form.desc} onChange={set('desc')} maxLength={500} placeholder="What is wrong, since when, and who it affects" />
            <span className="err">{errors.desc}</span>
          </label>
          <label className="chk">
            <input type="checkbox" checked={form.urgent} onChange={(e) => setForm({ ...form, urgent: e.target.checked })} />
            Mark as urgent (health or safety is affected)
          </label>
          <button className="btn p" style={{ marginTop: 14 }}>Submit report</button>
        </form>
        <aside>
          <h2>What happens next</h2>
          <ol style={{ paddingLeft: 18, margin: '12px 0' }}>
            <li>The report gets an ID you can track.</li>
            <li style={{ marginTop: 8 }}>It goes to the <b>{CATEGORIES[form.cat][1]}</b> team.</li>
            <li style={{ marginTop: 8 }}>
              {form.mode === 'room'
                ? 'Only you and the facility team can see this report.'
                : `Everyone in ${org.name} can see this report and add a "me too".`}
            </li>
            <li style={{ marginTop: 8 }}>When it is marked fixed, you confirm that it is really resolved.</li>
          </ol>
        </aside>
      </div>
    </>
  )
}
