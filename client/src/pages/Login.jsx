import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useApp } from '../store'
import { SPACE_TYPES, DEMO_ACCOUNTS } from '../data'
import Logo from '../components/Logo'

export default function Login() {
  const { user, users, orgs, login, signup } = useApp()
  const [mode, setMode] = useState('in') // 'in' = sign in, 'up' = create account
  const [form, setForm] = useState({
    name: '', email: '', pw: '', role: 'occupant', type: 'hostel',
    spaceName: '', floors: '4', rooms: '8', room: '',
  })
  const [errors, setErrors] = useState({})

  if (user) return <Navigate to="/" replace />

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const switchMode = (m) => { setMode(m); setErrors({}) }

  const spaceName = form.spaceName.trim()
  const existing = orgs.find((o) => o.name.toLowerCase() === spaceName.toLowerCase())
  const type = existing ? existing.type : form.type
  const layout = existing || { floors: +form.floors, rooms: +form.rooms }
  const noun = SPACE_TYPES[type].noun
  const unit = SPACE_TYPES[type].unit

  const validRoom = (value) => {
    const n = +value
    const floor = Math.floor(n / 100)
    const room = n % 100
    return /^\d{3,4}$/.test(value) && floor >= 1 && floor <= layout.floors && room >= 1 && room <= layout.rooms
  }

  const submit = (e) => {
    e.preventDefault()
    const err = {}
    const email = form.email.trim().toLowerCase()
    if (mode === 'in') {
      if (!email) err.email = 'Enter your email address.'
      else if (!login(email, form.pw)) err.pw = 'Incorrect email or password.'
    } else {
      if (form.name.trim().length < 2) err.name = 'Enter your full name.'
      if (!/^\S+@\S+\.\S+$/.test(email)) err.email = 'Enter a valid email address.'
      else if (users.some((u) => u.email === email)) err.email = 'An account with this email already exists.'
      if (form.pw.length < 6) err.pw = 'Use at least 6 characters.'
      if (spaceName.length < 3) err.spaceName = `Enter the name of your ${noun}.`
      if (!existing) {
        if (!(+form.floors >= 1 && +form.floors <= 12)) err.floors = 'Enter 1 to 12 floors.'
        if (!(+form.rooms >= 1 && +form.rooms <= 20)) err.rooms = 'Enter 1 to 20 rooms per floor.'
      }
      if (form.role === 'occupant' && form.room.trim() && !err.floors && !err.rooms && !validRoom(form.room.trim()))
        err.room = `Enter a valid ${unit.toLowerCase()} number, for example 304.`
      if (!Object.keys(err).length) signup({ ...form, orgId: existing?.id, type })
    }
    setErrors(err)
  }

  return (
    <div id="auth">
      <aside className="ap">
        <div className="brand"><Logo size={24} />Urbix</div>
        <div>
          <h1>Every floor. Every room. One place to report.</h1>
          <p>Urbix helps colleges, hostels, hospitals, apartments and offices report and fix everyday issues such as fans, wifi, washrooms, cleaning and food, floor by floor and room by room.</p>
          <ol>
            <li><b>01</b>Report an issue with its floor and room</li>
            <li><b>02</b>The facility team assigns it and updates the status</li>
            <li><b>03</b>You confirm when it is actually fixed</li>
          </ol>
        </div>
      </aside>
      <section className="af">
        <div>
          <div className="tabs" role="tablist">
            <button role="tab" aria-selected={mode === 'in'} onClick={() => switchMode('in')}>Sign in</button>
            <button role="tab" aria-selected={mode === 'up'} onClick={() => switchMode('up')}>Create account</button>
          </div>
          <form onSubmit={submit} noValidate>
            {mode === 'up' && (
              <label>Full name
                <input value={form.name} onChange={set('name')} autoComplete="name" />
                <span className="err">{errors.name}</span>
              </label>
            )}
            <label>Email
              <input type="email" value={form.email} onChange={set('email')} autoComplete="username" />
              <span className="err">{errors.email}</span>
            </label>
            <label>{mode === 'up' ? 'Password (6 or more characters)' : 'Password'}
              <input type="password" value={form.pw} onChange={set('pw')} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} />
              <span className="err">{errors.pw}</span>
            </label>

            {mode === 'up' && (
              <>
                <div className="seg">
                  <button type="button" aria-pressed={form.role === 'occupant'} onClick={() => setForm({ ...form, role: 'occupant' })}>I live or work here</button>
                  <button type="button" aria-pressed={form.role === 'staff'} onClick={() => setForm({ ...form, role: 'staff' })}>I manage facilities</button>
                </div>
                <label>Type of space
                  <select value={type} onChange={set('type')} disabled={!!existing}>
                    {Object.entries(SPACE_TYPES).map(([key, t]) => <option key={key} value={key}>{t.label}</option>)}
                  </select>
                </label>
                <label>Name of your {noun}
                  <input list="spaces" value={form.spaceName} onChange={set('spaceName')} placeholder={`Enter your ${noun} name`} />
                  <datalist id="spaces">
                    {orgs.filter((o) => o.type === type).map((o) => <option key={o.id} value={o.name} />)}
                  </datalist>
                  <span className="err">{errors.spaceName}</span>
                </label>
                {spaceName.length >= 3 && (
                  <p className="sub" style={{ margin: '-6px 0 14px' }}>
                    {existing
                      ? `Found: you will join ${existing.name} (${SPACE_TYPES[existing.type].label}).`
                      : `New ${noun}: it will be added with the layout below.`}
                  </p>
                )}
                {!existing && (
                  <>
                    <label>Number of floors
                      <input type="number" value={form.floors} onChange={set('floors')} />
                      <span className="err">{errors.floors}</span>
                    </label>
                    <label>Rooms per floor
                      <input type="number" value={form.rooms} onChange={set('rooms')} />
                      <span className="err">{errors.rooms}</span>
                    </label>
                  </>
                )}
                {form.role === 'occupant' && (
                  <label>Your {unit.toLowerCase()} number (optional)
                    <input value={form.room} onChange={set('room')} placeholder="For example 304" />
                    <span className="err">{errors.room}</span>
                  </label>
                )}
              </>
            )}

            <button className="btn p" style={{ width: '100%' }}>{mode === 'in' ? 'Sign in' : 'Create account'}</button>
            {mode === 'in' && (
              <p className="demo">
                Demo accounts (password <code>urbix123</code>):{' '}
                {DEMO_ACCOUNTS.map(([label, email], i) => (
                  <span key={email}>
                    {i > 0 && ' · '}
                    <button type="button" className="lnk" onClick={() => { setForm({ ...form, email, pw: 'urbix123' }); setErrors({}) }}>{label}</button>
                  </span>
                ))}
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  )
}
