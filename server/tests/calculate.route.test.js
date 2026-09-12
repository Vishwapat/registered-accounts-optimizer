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
  });

  test('rejects a request missing required numeric fields', async () => {
    const res = await request(app).post('/api/calculate').send({ province: 'ON' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });
});
