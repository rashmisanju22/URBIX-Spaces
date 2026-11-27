import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useStore } from '../store'
import Logo from '../Logo'

export default function Auth() {
  const { user, users, login, signup } = useStore()
  const [tab, setTab] = useState('in')
  const [f, setF] = useState({ name: '', email: '', pw: '' })
  const [err, setErr] = useState({})
  if (user) return <Navigate to="/" replace />

  const set = k => e => setF({ ...f, [k]: e.target.value })
  const switchTab = t => { setTab(t); setErr({}) }
  const demo = em => { setF({ ...f, email: em, pw: 'urbix123' }); setErr({}) }

  const submit = e => {
    e.preventDefault()
    const er = {}
    const em = f.email.trim().toLowerCase()
    if (tab === 'in') {
      if (!em) er.email = 'Enter your email address.'
      else if (!login(em, f.pw)) er.pw = 'Incorrect email or password.'
    } else {
      if (f.name.trim().length < 2) er.name = 'Enter your full name.'
      if (!/^\S+@\S+\.\S+$/.test(em)) er.email = 'Enter a valid email address.'
      else if (users.some(u => u.email === em)) er.email = 'An account with this email already exists.'
      if (f.pw.length < 6) er.pw = 'Use at least 6 characters.'
      if (!Object.keys(er).length) signup(f.name, em, f.pw)
    }
    setErr(er)
  }

  return (
    <div id="auth">
      <aside className="ap">
        <div className="brand"><Logo size={24} />Urbix</div>
        <div>
          <h1>Report local problems. Watch them get fixed.</h1>
          <p>Urbix connects residents with the departments responsible for waste, roads, lighting and water, and keeps every report visible until it is resolved.</p>
          <ol>
            <li><b>01</b>Report an issue with its location and details</li>
            <li><b>02</b>Neighbours upvote what needs attention first</li>
            <li><b>03</b>The department updates the status, and everyone can see it</li>
          </ol>
        </div>
      </aside>
      <section className="af">
        <div>
          <div className="tabs" role="tablist">
            <button role="tab" aria-selected={tab === 'in'} onClick={() => switchTab('in')}>Sign in</button>
            <button role="tab" aria-selected={tab === 'up'} onClick={() => switchTab('up')}>Create account</button>
          </div>
          <form onSubmit={submit} noValidate>
            {tab === 'up' && (
              <label>Full name
                <input value={f.name} onChange={set('name')} autoComplete="name" />
                <span className="err">{err.name}</span>
              </label>
            )}
            <label>Email
              <input type="email" value={f.email} onChange={set('email')} autoComplete="username" />
              <span className="err">{err.email}</span>
            </label>
            <label>{tab === 'up' ? 'Password (6 or more characters)' : 'Password'}
              <input type="password" value={f.pw} onChange={set('pw')} autoComplete={tab === 'up' ? 'new-password' : 'current-password'} />
              <span className="err">{err.pw}</span>
            </label>
            <button className="btn p" style={{ width: '100%' }}>{tab === 'in' ? 'Sign in' : 'Create resident account'}</button>
            {tab === 'in' && (
              <p className="demo">
                Demo accounts (password <code>urbix123</code>):{' '}
                <button type="button" className="lnk" onClick={() => demo('resident@urbix.demo')}>Resident</button> ·{' '}
                <button type="button" className="lnk" onClick={() => demo('authority@urbix.demo')}>Authority</button>
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  )
}
