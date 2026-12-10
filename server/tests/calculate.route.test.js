const request = require('supertest');
const app = require('../src/app');

describe('POST /api/calculate', () => {
  test('returns an allocation and a growth projection for valid input', async () => {
    const res = await request(app).post('/api/calculate').send({
      grossIncome: 70000,
      province: 'ON',
      monthlySavingsAvailable: 600,
      currentTFSARoom: 15000,
      currentRRSPRoom: 15000,
      currentFHSARoomAvailable: 0,
      isFirstTimeHomeBuyer: false,
    });

    expect(res.status).toBe(200);
    expect(res.body.allocation).toBeDefined();
    expect(res.body.projection).toBeInstanceOf(Array);
    expect(res.body.projection[0]).toEqual({ year: 0, balance: 0 });
    expect(res.body.monteCarlo.series).toHaveLength(21);
    expect(res.body.monteCarlo.summary.final.p10).toBeLessThan(res.body.monteCarlo.summary.final.p90);
  });

  test('rejects a request missing required numeric fields', async () => {
    const res = await request(app).post('/api/calculate').send({ province: 'ON' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });
});

describe('POST /api/insurance', () => {
  test('returns a DIME estimate', async () => {
    const res = await request(app).post('/api/insurance').send({ annualIncome: 60000, yearsOfIncome: 10, mortgageBalance: 300000 });
    expect(res.status).toBe(200);
    expect(res.body.coverageGap).toBe(900000);
  });

  test('rejects negative values', async () => {
    const res = await request(app).post('/api/insurance').send({ debts: -5 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/debts/);
  });
});
