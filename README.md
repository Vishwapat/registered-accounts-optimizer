# Registered Accounts Optimizer

[![CI](https://github.com/Vishwapat/registered-accounts-optimizer/actions/workflows/ci.yml/badge.svg)](https://github.com/Vishwapat/registered-accounts-optimizer/actions/workflows/ci.yml)

A savings planner for Canadian TFSA, RRSP and FHSA contributions. Enter your income, how much
you can save each month and your contribution room, and it recommends how to split that money
across accounts, explains why, and projects the growth year by year.

Case study: [vishwapat.vercel.app/projects/registered-accounts-optimizer](https://vishwapat.vercel.app/projects/registered-accounts-optimizer)

> Educational tool, not financial advice. Tax brackets and contribution limits change every
> year, so check current figures before relying on it (see `server/src/engine/constants.js`).

## How it decides

The engine follows the order a licensed advisor would usually walk a client through:

1. Employer RRSP match first, since it is a guaranteed return.
2. FHSA for first time home buyers, since it is deductible going in and tax free coming out.
3. RRSP or TFSA next, chosen by your combined federal and Ontario marginal tax rate.
4. Anything left goes to unregistered savings.

Every recommendation comes with a plain language reason, so the user can see the logic, not
just the numbers.

## Stack

- **Server:** Node.js, Express, PostgreSQL, JWT auth, bcrypt
- **Client:** React with Vite, Recharts
- **Testing:** Jest and Supertest, 18 tests, run in GitHub Actions on every push

## Project layout

```
server/
  src/engine/        pure calculation logic, no I/O, fully unit tested
    constants.js         contribution limits and tax brackets (update yearly)
    taxBrackets.js       marginal rate and total tax from bracket tables
    growthProjection.js  compound growth, year by year
    optimizer.js         the allocation rules above
  src/routes/        /api/auth, /api/calculate, /api/scenarios
  src/db/            PostgreSQL schema and connection pool
  tests/             engine unit tests and an API integration test
client/
  src/components/    CalculatorForm, AllocationResults, GrowthChart
```

Keeping all the money math in a pure engine is the main design choice. It means every path
through the allocation rules can be tested without a database or a browser.

## Run it locally

Server

```bash
cd server
cp .env.example .env   # fill in DATABASE_URL and JWT_SECRET
npm install
npm test
npm run dev            # http://localhost:4000
```

The calculator works without a database. PostgreSQL is only needed for accounts and saved
scenarios:

```bash
psql "$DATABASE_URL" -f server/src/db/schema.sql
```

Client

```bash
cd client
npm install
npm run dev            # http://localhost:5173
```

## What is next

- [ ] Deploy a live demo (Vercel for the client, a free Postgres host for the API)
- [ ] Login and saved scenarios in the frontend (the API already supports both)
- [ ] Monte Carlo mode that shows a range of outcomes instead of one fixed 6% return
- [ ] Tax brackets for provinces beyond Ontario

## License

[MIT](LICENSE)
