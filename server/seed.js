// Fills the database with the Urbix demo data (same data your React app uses).
// Run with:  npm run seed
// WARNING: it first deletes all existing organisations, users, reports and counters.
require('dns').setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const path = require('path');
const { pathToFileURL } = require('url');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const Organisation = require('./models/Organisation');
const User = require('./models/User');
const Report = require('./models/Report');
const Counter = require('./models/Counter');

const ObjectId = mongoose.Types.ObjectId;

// Turns the demo data from the React app into documents ready to save.
function build(demo, hashFor) {
  const orgId = {};
  const orgs = demo.orgs.map((o) => {
    orgId[o.id] = new ObjectId();
    return { _id: orgId[o.id], name: o.name, type: o.type, floors: o.floors, rooms: o.rooms, occ: o.occ };
  });

  const users = demo.users.map((u) => ({
    _id: new ObjectId(),
    name: u.name,
    email: u.email,
    passwordHash: hashFor(u.pw),
    role: u.role,
    org: orgId[u.org],
    room: u.room,
  }));
  const userByEmail = Object.fromEntries(users.map((u) => [u.email, u]));

  // Some demo reports were written by neighbours who are not demo accounts.
  // They only need an id (they cannot log in).
  const neighbours = {};
  const authorId = (email, name) => {
    if (userByEmail[email]) return userByEmail[email]._id;
    const key = email + '|' + name;
    if (!neighbours[key]) neighbours[key] = new ObjectId();
    return neighbours[key];
  };

  const reports = demo.reports.map((r) => ({
    id: r.id,
    org: orgId[r.org],
    cat: r.cat,
    title: r.title,
    desc: r.desc,
    floor: r.floor,
    room: r.room,
    area: r.area,
    common: r.common,
    urgent: r.urgent,
    by: authorId(r.by, r.byName),
    byName: r.byName,
    status: r.status,
    assignee: r.assignee,
    // Demo "me too" votes come from made-up people, so we only need ids.
    voters: r.voters.map(() => new ObjectId()),
    hist: r.hist.map((h) => ({ s: h.s, t: new Date(h.t), note: h.note })),
    createdAt: new Date(r.t),
  }));

  return { orgs, users, reports };
}

async function loadDemo() {
  const file = path.join(__dirname, '..', 'client', 'src', 'data.js');
  const d = await import(pathToFileURL(file).href);
  return { orgs: d.seedOrgs(), users: d.seedUsers(), reports: d.seedReports() };
}

async function run() {
  const demo = await loadDemo();
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Mongo connected');

  await Promise.all([
    Report.deleteMany({}),
    User.deleteMany({}),
    Organisation.deleteMany({}),
    Counter.deleteMany({}),
  ]);

  const hashes = {};
  for (const u of demo.users) {
    if (!hashes[u.pw]) hashes[u.pw] = await bcrypt.hash(u.pw, 10);
  }
  const { orgs, users, reports } = build(demo, (pw) => hashes[pw]);

  await Organisation.insertMany(orgs);
  await User.insertMany(users);
  await Report.insertMany(reports);

  const highest = Math.max(...reports.map((r) => Number(r.id.slice(3))));
  await Counter.create({ _id: 'report', seq: highest });

  console.log('Seeded ' + orgs.length + ' organisations, ' + users.length + ' users, ' + reports.length + ' reports');
  await mongoose.disconnect();
}

module.exports = { build, loadDemo };

if (require.main === module) {
  run().catch((e) => {
    console.error('Seed failed:', e.message);
    process.exit(1);
  });
}
