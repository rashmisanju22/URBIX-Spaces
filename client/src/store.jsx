// All app state lives here. For now it is saved in the browser (localStorage).
// In the MERN conversion, the functions below are the ones that will call the API.
import { createContext, useContext, useEffect, useState } from 'react'
import { seedOrgs, seedUsers, seedReports, STATUSES } from './data'

const AppContext = createContext(null)
export const useApp = () => useContext(AppContext)

const load = (key, fallback) => {
  try {
    const value = localStorage.getItem('urbix2.' + key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}
const save = (key, value) => {
  try {
    localStorage.setItem('urbix2.' + key, JSON.stringify(value))
  } catch {}
}

export function AppProvider({ children }) {
  const [orgs, setOrgs] = useState(() => load('orgs', null) || seedOrgs())
  const [users, setUsers] = useState(() => load('users', null) || seedUsers())
  const [reports, setReports] = useState(() => load('reports', null) || seedReports())
  const [session, setSession] = useState(() => load('session', null))
  const [toast, setToast] = useState('')

  useEffect(() => save('orgs', orgs), [orgs])
  useEffect(() => save('users', users), [users])
  useEffect(() => save('reports', reports), [reports])
  useEffect(() => save('session', session), [session])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2400)
    return () => clearTimeout(t)
  }, [toast])

  const user = users.find((u) => u.email === session) || null
  const org = (user && orgs.find((o) => o.id === user.org)) || null
  const staff = user?.role === 'staff'
  // Staff see every report of their org. Occupants see common-area reports and their own.
  const list = user
    ? reports.filter((r) => r.org === user.org && (staff || r.common || r.by === user.email))
    : []

  const login = (email, pw) => {
    const found = users.find((u) => u.email === email.trim().toLowerCase() && u.pw === pw)
    if (found) setSession(found.email)
    return !!found
  }

  const signup = (form) => {
    let orgId = form.orgId
    if (!orgId) {
      orgId = 'o' + Date.now()
      setOrgs([
        ...orgs,
        { id: orgId, name: form.spaceName.trim(), type: form.type, floors: +form.floors, rooms: +form.rooms, occ: {} },
      ])
    }
    const newUser = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      pw: form.pw,
      role: form.role,
      org: orgId,
      room: form.role === 'occupant' ? form.room.trim() : '',
    }
    setUsers([...users, newUser])
    setSession(newUser.email)
  }

  const logout = () => setSession(null)

  const addReport = (data) => {
    const now = Date.now()
    const id = 'UX-' + (Math.max(1000, ...reports.map((r) => +r.id.slice(3))) + 1)
    setReports([
      {
        ...data,
        id,
        org: user.org,
        by: user.email,
        byName: user.name,
        t: now,
        status: 0,
        assignee: '',
        voters: [],
        hist: [{ s: 0, t: now, note: 'Report received and logged.' }],
      },
      ...reports,
    ])
    setToast(`Report ${id} submitted`)
    return id
  }

  const vote = (id) =>
    setReports((all) =>
      all.map((r) =>
        r.id !== id
          ? r
          : {
              ...r,
              voters: r.voters.includes(session) ? r.voters.filter((v) => v !== session) : [...r.voters, session],
            }
      )
    )

  const setStatus = (id, status, note = '', assignee) => {
    setReports((all) =>
      all.map((r) => {
        if (r.id !== id) return r
        const newAssignee =
          assignee !== undefined && assignee.trim() && assignee.trim() !== r.assignee ? assignee.trim() : ''
        const text = [newAssignee && `Assigned to ${newAssignee}.`, note].filter(Boolean).join(' ')
        if (r.status === status && !text) return r
        return {
          ...r,
          status,
          assignee: newAssignee || r.assignee,
          hist: [...r.hist, { s: status, t: Date.now(), note: text }],
        }
      })
    )
    setToast(`${id} marked ${STATUSES[status].toLowerCase()}`)
  }

  // Reporter says whether a "Fixed" report is really fixed (-> Closed) or not (-> back to In progress).
  const confirmFix = (id, isFixed) =>
    setStatus(id, isFixed ? 4 : 2, isFixed ? 'Confirmed fixed by reporter.' : 'Reopened by reporter: still not fixed.')

  const setOcc = (room, value) =>
    setOrgs((all) => all.map((o) => (o.id !== user.org ? o : { ...o, occ: { ...o.occ, [room]: value } })))

  const value = { orgs, users, user, org, staff, list, toast, login, signup, logout, addReport, vote, setStatus, confirmFix, setOcc }
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
