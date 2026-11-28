import { Navigate, Route, Routes } from 'react-router-dom'
import { useApp } from './store'
import Layout from './components/Layout'
import Login from './pages/Login'
import Overview from './pages/Overview'
import Report from './pages/Report'
import Issues from './pages/Issues'
import IssueDetail from './pages/IssueDetail'
import Manage from './pages/Manage'
import Floors from './pages/Floors'

// Guard: not logged in -> /login. Wrong role for the page -> back to overview.
function Protected({ role }) {
  const { user, staff } = useApp()
  if (!user) return <Navigate to="/login" replace />
  if (role && (role === 'staff') !== staff) return <Navigate to="/" replace />
  return <Layout />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Protected />}>
        <Route path="/" element={<Overview />} />
        <Route path="/issues" element={<Issues />} />
        <Route path="/issues/:id" element={<IssueDetail />} />
      </Route>
      <Route element={<Protected role="occupant" />}>
        <Route path="/report" element={<Report />} />
      </Route>
      <Route element={<Protected role="staff" />}>
        <Route path="/manage" element={<Manage />} />
        <Route path="/floors" element={<Floors />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
