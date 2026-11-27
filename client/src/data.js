// Shared constants, helpers and sample data.
export const T = {
  garbage: ['Overflowing bin', 'Waste', 'Sanitation'],
  dump: ['Illegal dumping', 'Waste', 'Sanitation'],
  pothole: ['Pothole', 'Civic', 'Roads'],
  light: ['Streetlight outage', 'Civic', 'Lighting'],
  leak: ['Water leak', 'Civic', 'Water Board'],
} // [label, category, department]

export const ST = ['Submitted', 'Acknowledged', 'In progress', 'Resolved']
export const DEPT = ['Sanitation', 'Roads', 'Lighting', 'Water Board']
export const DAY = 864e5

export const ago = t => {
  const m = Math.floor((Date.now() - t) / 6e4)
  if (m < 60) return Math.max(m, 1) + ' min ago'
  const h = Math.floor(m / 60)
  return h < 24 ? h + ' h ago' : Math.floor(h / 24) + ' d ago'
}
export const fmt = t =>
  new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
export const overdue = r => r.status === 0 && Date.now() - r.t > 3 * DAY

const A = ['resident@urbix.demo', 'Asha Rao']
const K = ['seed-k', 'Kiran M']
const M = ['seed-m', 'Meera S']
const H = ['seed-h', 'Rahul D']

const mk = (n, type, title, loc, desc, who, days, st, votes, notes) => {
  const t0 = Date.now() - days * DAY
  return {
    id: 'UX-' + n, type, title, loc, desc, by: who[0], byName: who[1], t: t0, status: st,
    voters: Array.from({ length: votes }, (_, i) => 'seed' + i),
    hist: Array.from({ length: st + 1 }, (_, i) => ({
      s: i, t: t0 + (i * days * DAY) / (st + 1), note: notes[i] || (i ? '' : 'Report received and logged.'),
    })),
  }
}

export const seedReports = () => [
  mk(1001, 'pothole', 'Deep pothole at the bus stop', 'Bull Temple Road, Basavanagudi', 'A pothole about a foot wide has opened at the edge of the carriageway. Two-wheelers swerve into the traffic lane to avoid it, especially after dark.', A, 6, 2, 23, ['', 'Forwarded to the Roads department.', 'Patching scheduled for this week.']),
  mk(1002, 'garbage', 'Bin overflowing for several days', '11th Cross, Jayanagar 4th Block', 'The community bin has not been cleared since the weekend. Waste is spilling onto the footpath and attracting stray dogs.', K, 4, 1, 17, ['', 'Sanitation supervisor notified.']),
  mk(1003, 'light', 'Three streetlights out in a row', 'Gavipuram Main Road', 'Three consecutive streetlights have been off for over a week, leaving the stretch near the school gate completely dark in the evening.', M, 9, 3, 12, ['', 'Assigned to Lighting department.', 'Technician inspected the poles.', 'Faulty cable replaced and lights restored.']),
  mk(1004, 'leak', 'Water leaking from the main pipe', 'KR Road, near the circle', 'Clean water has been running onto the road since early morning from a joint in the main pipe, forming a large puddle.', H, 2, 0, 9, []),
  mk(1005, 'dump', 'Construction debris dumped on a vacant plot', 'Hanumanthanagar, near 80 Feet Road', 'Several truckloads of debris and plastic waste were dumped overnight on the empty plot beside the apartments.', K, 5, 0, 6, []),
  mk(1006, 'pothole', 'Road caved in after heavy rain', 'BTM 2nd Stage, service road', 'A section of the service road has sunk about 30 cm. Cars scrape the bottom and bikes lose balance.', M, 3, 1, 14, ['', 'Site visit requested by Roads department.']),
  mk(1007, 'garbage', 'Uncollected waste near the park gate', 'Jayanagar 3rd Block', 'Garbage bags are piling up near the park entrance and the morning collection vehicle has skipped this street twice.', A, 1, 0, 4, []),
]

export const seedUsers = () => [
  { name: 'Asha Rao', email: A[0], pw: 'urbix123', role: 'resident' },
  { name: 'Municipal Officer', email: 'authority@urbix.demo', pw: 'urbix123', role: 'authority' },
]
