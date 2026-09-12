# Registered Accounts Optimizer

A savings allocator for Canadian TFSA, RRSP, and FHSA contributions. Enter your
income, savings goal, and current contribution room, and it recommends how to
split your savings across accounts — in the order a Canadian advisor typically
would (employer RRSP match → FHSA for first-time buyers → RRSP or TFSA based
on your marginal tax rate) — then projects long-term growth.

**Educational tool, not financial advice.** Tax brackets and contribution
limits change every year; verify current figures before relying on this for a
real decision (see `server/src/engine/constants.js`).

## Why this exists

Most student projects are solo scripts. This one is scoped to actually
demonstrate: a REST API with auth and a database, a pure and fully
unit-tested calculation core, a React frontend consuming that API, and CI
that runs the test suite on every push.

## Architecture

```
server/   Express API
  src/engine/    Pure calculation logic — no I/O, fully unit-tested
    constants.js       CRA contribution limits + tax brackets (update yearly)
    taxBrackets.js      Marginal rate / total tax owed from bracket tables
    growthProjection.js Compound-growth year-by-year projection
    optimizer.js        The allocation heuristic (employer match → FHSA → RRSP/TFSA)
  src/routes/     /api/auth, /api/calculate, /api/scenarios
  src/db/         PostgreSQL schema + connection pool
  tests/          Jest unit tests (engine) + supertest integration test (routes)

client/   React (Vite) frontend
  src/components/ CalculatorForm, AllocationResults, GrowthChart (recharts)

.github/workflows/ci.yml   Runs the server test suite on every push/PR
```

## Running it locally

**Backend**
```
cd server
cp .env.example .env      # then fill in a real DATABASE_URL and JWT_SECRET
npm install
npm test                  # 18 tests: engine logic + one API integration test
npm run dev
```

**Database** (only needed for auth/scenarios — the calculator itself has no DB dependency)
```
psql $DATABASE_URL -f server/src/db/schema.sql
```

**Frontend**
```
cd client
npm install
npm run dev                # http://localhost:5173
```

## Roadmap

Rough scope for the rest of the semester, in priority order:

- [ ] Wire login/register into the frontend and let users save/reload named scenarios (backend API already supports this — `/api/auth`, `/api/scenarios`)
- [ ] Add a Monte Carlo mode: instead of one fixed 6% return, simulate a distribution of market outcomes and show a confidence band, not just a single line
- [ ] Deploy: backend to Render/Railway, frontend to Vercel/Netlify, database on Neon/Supabase free tier — get a live link like the Stock Market Dashboard has
- [ ] Extend `PROVINCIAL_BRACKETS` beyond Ontario
- [ ] Add an insurance-needs calculator (DIME method) as a second tool in the same app, backed by the same LLQP domain knowledge
