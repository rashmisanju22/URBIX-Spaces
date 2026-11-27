# Urbix: React frontend (MERN, frontend only)

React + Vite + React Router. No backend: users and reports are stored in the
browser (localStorage), see `src/store.jsx`.

## Run
    npm install
    npm run dev          # http://localhost:5173

## Demo accounts (password: urbix123)
- resident@urbix.demo
- authority@urbix.demo

## Structure
    src/
      main.jsx          entry point (Router + store provider)
      App.jsx           layout, navigation, route guards by role
      store.jsx         all data and actions (localStorage for now)
      data.js           constants, helpers, sample data
      components.jsx    Badge, VoteButton, ReportRow
      pages/            Auth, Home, ReportIssue, Community, Detail, Authority

## Connecting the backend later (the M, E and N of MERN)
Only `store.jsx` changes: each function becomes an Axios call to an Express
route (login, signup, create report, upvote, update status) backed by MongoDB.
