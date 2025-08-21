const { Router } = require('express');
const { listPokemon, getPokemonById } = require('../controllers/pokemonsController');

const r = Router();

// GET /api/pokemon?search=&type=&page=&pageSize=
r.get('/', listPokemon);

// GET /api/pokemon/:id
r.get('/:id', getPokemonById);

module.exports = r;
