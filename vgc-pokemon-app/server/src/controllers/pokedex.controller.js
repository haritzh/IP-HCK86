const cache = require('../utils/cache');
const http = require('../utils/http');
const base = process.env.POKEAPI_BASE || 'https://pokeapi.co/api/v2';

/*
  💡 Proxy ke PokeAPI
  ❗ Cache biar ga keban rate-limit
  🧠 Limit 151 Pokémon pertama (Gen 1)
*/
async function listOrSearch(req, res, next) {
  try {
    const { name, limit = 20, offset = 0 } = req.query;

    if (name) {
      const key = `pkmn:${name.toLowerCase()}`;
      const cached = cache.get(key);
      if (cached) return res.json(cached);

      const { data } = await http.get(`${base}/pokemon/${name.toLowerCase()}`);
      const result = {
        id: data.id,
        name: data.name,
        types: data.types.map(t => t.type.name),
        abilities: data.abilities.map(a => a.ability.name),
        stats: data.stats.map(s => ({ name: s.stat.name, base: s.base_stat }))
      };
      cache.set(key, result);
      return res.json(result);
    } else {
      const key = `pkmn:list:${limit}:${offset}`;
      const cached = cache.get(key);
      if (cached) return res.json(cached);

      const cappedLimit = Math.min(Number(limit), 151);
      const { data } = await http.get(`${base}/pokemon?limit=151&offset=0`);
      const slice = data.results.slice(Number(offset), Number(offset) + cappedLimit);
      cache.set(key, slice);
      return res.json(slice);
    }
  } catch (err) {
    next(err);
  }
}

module.exports = { listOrSearch };
