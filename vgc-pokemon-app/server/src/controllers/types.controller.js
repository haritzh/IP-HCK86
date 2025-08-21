const cache = require('../utils/cache');
const http = require('../utils/http');
const base = process.env.POKEAPI_BASE || 'https://pokeapi.co/api/v2';

/*
  ❗ Ambil /type lalu tiap detailnya -> build chart:
  { typeName: { strongAgainst: [...], weakTo: [...] } }
  🧠 Cache 1 jam (TTL global).
*/
async function typeChart(req, res, next) {
  try {
    const key = 'types:chart:v1';
    const cached = cache.get(key);
    if (cached) return res.json(cached);

    const { data } = await http.get(`${base}/type`);
    const types = data.results.map(t => t.name);
    const chart = {};
    for (const t of types) {
      const { data: det } = await http.get(`${base}/type/${t}`);
      const strong = det.damage_relations.double_damage_to.map(x => x.name);
      const weak = det.damage_relations.double_damage_from.map(x => x.name);
      chart[t] = { strongAgainst: strong, weakTo: weak };
    }
    cache.set(key, chart);
    res.json(chart);
  } catch (err) { next(err); }
}

module.exports = { typeChart };
