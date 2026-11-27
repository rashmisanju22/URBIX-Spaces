import { Routes, Route, Navigate, NavLink, Outlet } from 'react-router-dom'
import { useStore } from './store'
import Logo from './Logo'
import Auth from './pages/Auth'
import Home from './pages/Home'
import ReportIssue from './pages/ReportIssue'
import Community from './pages/Community'
import Detail from './pages/Detail'
import Authority from './pages/Authority'

function Layout() {
  const { user, logout, toast } = useStore()
  const au = user.role === 'authority'
  return (
    <>
      <header className="top">
        <div className="brand"><Logo />Urbix</div>
        <nav id="nav">
          <NavLink to="/" end>Overview</NavLink>
          {!au && <NavLink to="/report">Report an issue</NavLink>}
          <NavLink to="/community">Community reports</NavLink>
          {au && <NavLink to="/authority">Authority dashboard</NavLink>}
        </nav>
        <div className="usr">
          <span>{user.name}</span>
          <span className="tag">{au ? 'Authority' : 'Resident'}</span>
          <button className="btn" onClick={logout}>Sign out</button>
        </div>
      </header>
      <main><Outlet /></main>
      <footer>Urbix prototype. Accounts and reports are stored in this browser only.</footer>
      <div id="toast" className={toast ? 'show' : ''} role="status" aria-live="polite">{toast}</div>
    </>
  )
}

// Only logged-in users can enter; some routes are limited to one role.
function Guard({ role }) {
  const { user } = useStore()
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to="/" replace />
  return <Layout />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Auth />} />
      <Route element={<Guard />}>
        <Route path="/" element={<Home />} />
        <Route path="/community" element={<Community />} />
        <Route path="/community/:id" element={<Detail />} />
      </Route>
      <Route element={<Guard role="resident" />}>
        <Route path="/report" element={<ReportIssue />} />
      </Route>
      <Route element={<Guard role="authority" />}>
        <Route path="/authority" element={<Authority />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
