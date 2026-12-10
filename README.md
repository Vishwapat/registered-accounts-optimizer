# Registered Accounts Optimizer

[![CI](https://github.com/Vishwapat/registered-accounts-optimizer/actions/workflows/ci.yml/badge.svg)](https://github.com/Vishwapat/registered-accounts-optimizer/actions/workflows/ci.yml)

A savings planner for Canadian TFSA, RRSP and FHSA contributions. Enter your income, how much
you can save each month and your contribution room, and it recommends how to split that money
across accounts, explains why, and shows a realistic range of where it could grow. A second tab
estimates how much life insurance a family needs.

**Live demo:** [registered-accounts-optimizer.vercel.app](https://registered-accounts-optimizer.vercel.app)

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

## Monte Carlo projection

A single "6% a year" line hides how bumpy markets are. The engine also runs 1,000 simulated
market paths, drawing each year's return from a lognormal distribution with the same average,
and reports the 10th, 50th and 90th percentile balance for every year. A seeded random number
generator keeps results reproducible, so the tests can check exact behaviour.

## Insurance needs (DIME)

The second calculator uses the DIME method from needs based life insurance planning: Debt,
Income replacement, Mortgage and Education, minus existing coverage and savings. It returns the
coverage gap with a line by line explanation.

## Stack

- **Server:** Node.js, Express, PostgreSQL, JWT auth, bcrypt
- **Client:** React with Vite, Recharts
- **Testing:** Jest and Supertest, 34 tests, plus a client lint and build, all in GitHub Actions on every push
- **Hosting:** Vercel, with the calculators served as serverless functions that reuse the same handlers as the Express API

## Project layout

```
server/
  src/engine/        pure calculation logic, no I/O, fully unit tested
    constants.js         contribution limits and tax brackets (update yearly)
    taxBrackets.js       marginal rate and total tax from bracket tables
    growthProjection.js  compound growth, year by year
    optimizer.js         the allocation rules above
    monteCarlo.js        seeded simulation of 1,000 market paths
    insuranceNeeds.js    DIME life insurance estimate
  src/services/      request handlers shared by Express and the serverless demo
  src/routes/        /api/auth, /api/calculate, /api/insurance, /api/scenarios
  src/db/            PostgreSQL schema and connection pool
  tests/             engine unit tests and an API integration test
client/
  src/components/    CalculatorForm, AllocationResults, GrowthChart, InsuranceCalculator
api/                 serverless entry points for the live demo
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

- [x] Live demo on Vercel
- [x] Monte Carlo mode that shows a range of outcomes instead of one fixed 6% return
- [x] Life insurance needs calculator (DIME)
- [ ] Login and saved scenarios in the frontend (the API already supports both)
- [ ] Tax brackets for provinces beyond Ontario

## License

[MIT](LICENSE)
