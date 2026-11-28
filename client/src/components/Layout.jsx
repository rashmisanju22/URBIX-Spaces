// Page frame: top bar, navigation, footer and the toast message.
import { NavLink, Outlet } from 'react-router-dom'
import { useApp } from '../store'
import { SPACE_TYPES } from '../data'
import Logo from './Logo'

export default function Layout() {
  const { user, org, staff, logout, toast } = useApp()
  return (
    <>
      <header className="top">
        <div className="brand">
          <Logo />
          Urbix
        </div>
        <nav id="nav">
          <NavLink to="/" end>Overview</NavLink>
          {!staff && <NavLink to="/report">Report an issue</NavLink>}
          {!staff && <NavLink to="/issues">Issues</NavLink>}
          {staff && <NavLink to="/manage">Manage reports</NavLink>}
          {staff && <NavLink to="/floors">Floor view</NavLink>}
        </nav>
        <div className="usr">
          <span>{user.name}</span>
          <span className="tag">{staff ? 'Facility staff' : 'Occupant'}</span>
          <span className="sub">
            {org.name} · {SPACE_TYPES[org.type].label}
          </span>
          <button className="btn" onClick={logout}>Sign out</button>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer>Urbix prototype. Accounts and reports are stored in this browser only.</footer>
      <div id="toast" className={toast ? 'show' : ''} role="status" aria-live="polite">
        {toast}
      </div>
    </>
  )
}
