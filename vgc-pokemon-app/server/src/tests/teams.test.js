const request = require('supertest');
const app = require('../app');

async function login() {
  const res = await request(app).post('/auth/login').send({ email:'ash@kanto.co', password:'12345678' });
  return res.body.access_token;
}

describe('Teams', () => {
  test('public list all -> 200', async () => {
    const res = await request(app).get('/teams/all');
    expect(res.status).toBe(200);
  });

  test('create list update delete flow', async () => {
    const token = await login();
    const create = await request(app).post('/teams').set('Authorization','Bearer '+token).send({
      name: 'Kanto Champs',
      members: [
        { pokemonName: 'Pikachu' },
        { pokemonName: 'Pikachu' },
        { pokemonName: 'Charizard' },
        { pokemonName: 'Snorlax' }
      ]
    });
    expect(create.status).toBe(201);
    const id = create.body.id;

    const mine = await request(app).get('/teams').set('Authorization','Bearer '+token);
    expect(mine.status).toBe(200);
    expect(mine.body.length).toBeGreaterThan(0);

    const upd = await request(app).put('/teams/'+id).set('Authorization','Bearer '+token).send({
      name: 'Kanto Champs Updated',
      members: [
        { pokemonName: 'Pikachu' },
        { pokemonName: 'Charizard' },
        { pokemonName: 'Snorlax' },
        { pokemonName: 'Snorlax' }
      ]
    });
    expect(upd.status).toBe(200);
    expect(upd.body.name).toBe('Kanto Champs Updated');

    const del = await request(app).delete('/teams/'+id).set('Authorization','Bearer '+token);
    expect(del.status).toBe(204);
  });
});
