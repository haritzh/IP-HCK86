const request = require('supertest');
const app = require('../app');

describe('Auth', () => {
  test('register -> 201', async () => {
    const res = await request(app).post('/auth/register').send({ email: 'misty@kanto.co', password: '12345678' });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('email', 'misty@kanto.co');
  });

  test('login -> 200 token', async () => {
    const res = await request(app).post('/auth/login').send({ email: 'ash@kanto.co', password: '12345678' });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('access_token');
  });

  test('me unauthorized -> 401', async () => {
    const res = await request(app).get('/auth/me');
    expect(res.status).toBe(401);
  });

  test('me ok -> 200', async () => {
    const login = await request(app).post('/auth/login').send({ email: 'ash@kanto.co', password: '12345678' });
    const token = login.body.access_token;
    const res = await request(app).get('/auth/me').set('Authorization', 'Bearer ' + token);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('email', 'ash@kanto.co');
  });
});
