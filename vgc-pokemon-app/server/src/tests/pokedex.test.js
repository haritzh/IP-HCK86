const request = require('supertest');
const app = require('../app');
const nock = require('nock');

const base = 'https://pokeapi.co/api/v2';

describe('Pokedex', () => {
  afterEach(() => nock.cleanAll());

  test('list 151 slice -> 200', async () => {
    nock(base).get('/pokemon').query(true).reply(200, { results: Array.from({length:151}, (_,i)=>({ name:'p'+(i+1), url:`${base}/pokemon/${i+1}`})) });
    const res = await request(app).get('/pokedex?limit=10&offset=0');
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(10);
  });

  test('search by name -> 200 minimal fields', async () => {
    nock(base).get('/pokemon/pikachu').reply(200, {
      id: 25, name:'pikachu',
      types:[{type:{name:'electric'}}],
      abilities:[{ability:{name:'static'}}],
      stats:[{stat:{name:'speed'}, base_stat:90}]
    });
    const res = await request(app).get('/pokedex?name=pikachu');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id:25, name:'pikachu' });
  });
});
