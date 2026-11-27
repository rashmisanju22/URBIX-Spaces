// App-wide state. Data is kept in localStorage (no backend).
// When a backend is added later, only the functions in this file change:
// each one becomes an Axios call to an Express route.
import { createContext, useContext, useEffect, useState } from 'react'
import { ST, seedReports, seedUsers } from './data'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

const load = (k, d) => {
  try {
    const v = localStorage.getItem('urbix.' + k)
    return v ? JSON.parse(v) : d
  } catch {
    return d
  }
}
const save = (k, v) => {
  try {
    localStorage.setItem('urbix.' + k, JSON.stringify(v))
  } catch {}
}

export function StoreProvider({ children }) {
  const [users, setUsers] = useState(() => load('users', null) || seedUsers())
  const [reports, setReports] = useState(() => load('reports', null) || seedReports())
  const [email, setEmail] = useState(() => load('session', null))
  const [toast, setToast] = useState('')

  useEffect(() => save('users', users), [users])
  useEffect(() => save('reports', reports), [reports])
  useEffect(() => save('session', email), [email])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2400)
    return () => clearTimeout(t)
  }, [toast])

  const user = users.find(u => u.email === email) || null

  const login = (em, pw) => {
    const u = users.find(x => x.email === em.trim().toLowerCase() && x.pw === pw)
    if (u) setEmail(u.email)
    return !!u
  }
  const signup = (name, em, pw) => {
    const u = { name: name.trim(), email: em.trim().toLowerCase(), pw, role: 'resident' }
    setUsers([...users, u])
    setEmail(u.email)
  }
  const logout = () => setEmail(null)

  const addReport = data => {
    const t = Date.now()
    const id = 'UX-' + (Math.max(1000, ...reports.map(r => +r.id.slice(3))) + 1)
    setReports([
      { ...data, id, by: user.email, byName: user.name, t, status: 0, voters: [],
        hist: [{ s: 0, t, note: 'Report received and logged.' }] },
      ...reports,
    ])
    setToast(`Report ${id} submitted`)
    return id
  }

  const vote = id =>
    setReports(rs =>
      rs.map(r =>
        r.id !== id ? r : {
          ...r,
          voters: r.voters.includes(email) ? r.voters.filter(v => v !== email) : [...r.voters, email],
        }
      )
    )

  const setStatus = (id, s, note = '') => {
    setReports(rs =>
      rs.map(r =>
        r.id !== id || (r.status === s && !note) ? r : { ...r, status: s, hist: [...r.hist, { s, t: Date.now(), note }] }
      )
    )
    setToast(`${id} marked ${ST[s].toLowerCase()}`)
  }

  const value = { user, users, reports, toast, login, signup, logout, addReport, vote, setStatus }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
