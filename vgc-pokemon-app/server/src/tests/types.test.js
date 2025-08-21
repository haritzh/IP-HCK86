const request = require('supertest');
const app = require('../app');
const nock = require('nock');

const base = 'https://pokeapi.co/api/v2';

describe('Types', () => {
  afterEach(() => nock.cleanAll());

  test('chart -> 200', async () => {
    nock(base).get('/type').reply(200, { results: [{name:'fire'}, {name:'water'}] });
    nock(base).get('/type/fire').reply(200, { damage_relations: { double_damage_to:[{name:'grass'}], double_damage_from:[{name:'water'}] } });
    nock(base).get('/type/water').reply(200, { damage_relations: { double_damage_to:[{name:'fire'}], double_damage_from:[{name:'electric'}] } });
    const res = await request(app).get('/types');
    expect(res.status).toBe(200);
    expect(res.body.fire).toBeDefined();
    expect(res.body.water).toBeDefined();
  });
});
