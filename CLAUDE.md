# Registered Accounts Optimizer

Two-part JavaScript repo: an Express API (`server/`) and a Vite + React frontend (`client/`). No TypeScript despite `@types/react` being present in `client/package.json` — that's editor intellisense only, all source files are `.jsx`/`.js`.

## Commands

**server/** (CommonJS, plain Node — no build step)
- `npm test` — Jest, runs everything in `server/tests/`
- `npm run test:watch` — Jest watch mode
- `npm run dev` — `node --watch src/index.js`, listens on `PORT` (default 4000)
- Needs `server/.env` (copy from `.env.example`): `PORT`, `DATABASE_URL`, `JWT_SECRET`

**client/** (Vite, React 19, plain JSX)
- `npm run dev` — dev server on :5173
- `npm run build` — production build via `vite build`
- `npm run lint` — **oxlint**, not ESLint (see `.oxlintrc.json`, plugins: `react`, `oxc`)

## Layout and conventions

- `server/src/engine/` — pure calculation logic, zero I/O, the part of the codebase actually worth testing carefully. `constants.js` holds every CRA dollar figure and tax bracket with a "LAST VERIFIED" comment — these are real values that go stale yearly, update them there rather than inlining new ones elsewhere.
- `server/tests/` — flat, one file per engine module (`taxBrackets.test.js`, `growthProjection.test.js`, `optimizer.test.js`) plus one supertest integration test (`calculate.route.test.js`) hitting `src/app.js` directly (no server boot needed for tests).
- `server/src/routes/` — one router file per resource (`auth.js`, `calculate.js`, `scenarios.js`), mounted in `src/app.js`. `scenarios.js` is the only one requiring auth (`src/middleware/requireAuth.js`, JWT bearer token).
- `server/src/db/` — `pool.js` (pg Pool from `DATABASE_URL`) and `schema.sql` (run manually with `psql $DATABASE_URL -f server/src/db/schema.sql` — no migration tool).
- `client/src/components/` — one component per concern: `CalculatorForm`, `AllocationResults`, `GrowthChart`. `client/src/api.js` is the only place that calls the backend (`VITE_API_URL`, defaults to `localhost:4000`).
- Charting gotcha: recharts renders `stroke`/`fill`/`stop-color` as raw SVG attributes, which do **not** resolve CSS custom properties (`var(--accent)` silently fails). `GrowthChart.jsx` uses literal hex constants that mirror `App.css` tokens instead — keep them in sync manually if the palette changes.
- No auth UI wired up yet — `/api/auth` and `/api/scenarios` exist and are tested at the API level, but nothing in `client/` calls them yet.
