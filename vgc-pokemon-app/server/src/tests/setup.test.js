const request = require('supertest');
const app = require('../app');
const { sequelize, User, Team, TeamMember } = require('../db/models');

// Global setup/teardown for test DB
beforeAll(async () => {
  await sequelize.sync({ force: true });
  await User.create({ email: 'ash@kanto.co', password: '12345678', displayName: 'Ash' });
});

afterAll(async () => {
  await sequelize.close();
});

test('GET / root works', async () => {
  const res = await request(app).get('/');
  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty('message', 'Pokémon VGC API');
});
