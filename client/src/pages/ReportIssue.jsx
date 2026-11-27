import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { T } from '../data'

const opts = keys => keys.map(k => <option key={k} value={k}>{T[k][0]}</option>)

export default function ReportIssue() {
  const { addReport } = useStore()
  const navigate = useNavigate()
  const [f, setF] = useState({ type: 'garbage', title: '', loc: '', desc: '' })
  const [err, setErr] = useState({})
  const set = k => e => setF({ ...f, [k]: e.target.value })

  const submit = e => {
    e.preventDefault()
    const er = {}
    if (f.title.trim().length < 5) er.title = 'Enter a title of at least 5 characters.'
    if (!f.loc.trim()) er.loc = 'Enter where the issue is.'
    if (f.desc.trim().length < 15) er.desc = 'Describe the issue in at least 15 characters.'
    setErr(er)
    if (Object.keys(er).length) return
    const id = addReport({ type: f.type, title: f.title.trim(), loc: f.loc.trim(), desc: f.desc.trim() })
    navigate(`/community/${id}`)
  }

  return (
    <>
      <div className="ph"><div><h1>Report an issue</h1><p className="mut">Give enough detail for the department to find and fix it.</p></div></div>
      <div className="two f">
        <form onSubmit={submit} noValidate>
          <label>Issue type
            <select value={f.type} onChange={set('type')}>
              <optgroup label="Waste">{opts(['garbage', 'dump'])}</optgroup>
              <optgroup label="Civic issues">{opts(['pothole', 'light', 'leak'])}</optgroup>
            </select>
          </label>
          <label>Title
            <input value={f.title} onChange={set('title')} maxLength={80} placeholder="Short summary of the problem" />
            <span className="err">{err.title}</span>
          </label>
          <label>Location
            <input value={f.loc} onChange={set('loc')} maxLength={100} placeholder="Street, area and nearest landmark" />
            <span className="err">{err.loc}</span>
          </label>
          <label>Description
            <textarea rows={5} value={f.desc} onChange={set('desc')} maxLength={500} placeholder="What is wrong, since when, and who it affects" />
            <span className="err">{err.desc}</span>
          </label>
          <button className="btn p">Submit report</button>
        </form>
        <aside>
          <h2>What happens next</h2>
          <ol style={{ paddingLeft: 18, margin: '12px 0' }}>
            <li>The report gets an ID you can track.</li>
            <li style={{ marginTop: 8 }}>It is routed to the <b>{T[f.type][2]}</b> department.</li>
            <li style={{ marginTop: 8 }}>Residents upvote it, and the status is updated as work progresses.</li>
          </ol>
        </aside>
      </div>
    </>
  )
}
