const request = require('supertest');
const app = require('../app');

describe('AI', () => {
  test('suggest -> 200 with mock when no API key', async () => {
    const res = await request(app).post('/ai/suggest').send({ members: ['Pikachu'] });
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.suggestions)).toBe(true);
    expect(res.body.suggestions.length).toBeGreaterThan(0);
  });
});
