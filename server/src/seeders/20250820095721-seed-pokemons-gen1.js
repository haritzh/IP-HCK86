'use strict';

const POKE_URL = 'https://pokeapi.co/api/v2/pokemon/';
/**
 * Ability detail example endpoint:
 * https://pokeapi.co/api/v2/ability/{id or name}
 */

function mapStats(statsArray) {
  const out = { hp: 0, atk: 0, def: 0, spAtk: 0, spDef: 0, spd: 0 };
  for (const s of statsArray || []) {
    const name = s.stat?.name;
    const base = s.base_stat ?? 0;
    if (name === 'hp') out.hp = base;
    else if (name === 'attack') out.atk = base;
    else if (name === 'defense') out.def = base;
    else if (name === 'special-attack') out.spAtk = base;
    else if (name === 'special-defense') out.spDef = base;
    else if (name === 'speed') out.spd = base;
  }
  return out;
}

// Cache supaya ability yg sama tidak di-fetch berkali2
const abilityCache = new Map();

async function fetchAbilityDescription(url) {
  // url contoh: https://pokeapi.co/api/v2/ability/31/
  if (!url) return '';

  if (abilityCache.has(url)) return abilityCache.get(url);

  const res = await fetch(url);
  if (!res.ok) {
    abilityCache.set(url, '');
    return '';
  }
  const data = await res.json();
  // effect_entries: [{ effect, short_effect, language: { name: 'en' } }, ...]
  const en = (data.effect_entries || []).find(e => e.language?.name === 'en');
  const desc = (en?.short_effect || en?.effect || '').replace(/\n|\r/g, ' ').trim();
  abilityCache.set(url, desc);
  return desc;
}

async function fetchPokemon(id) {
  const res = await fetch(`${POKE_URL}${id}`);
  if (!res.ok) throw new Error(`Fetch ${id} failed: ${res.status}`);
  const data = await res.json();

  const name = String(data.name || '').toLowerCase();
  const spriteUrl =
    data.sprites?.other?.['official-artwork']?.front_default ||
    data.sprites?.front_default ||
    null;

  const stats = mapStats(data.stats);

  // abilities dari detail pokemon: [{ ability: { name, url }, is_hidden, slot }]
  const rawAbilities = Array.isArray(data.abilities) ? data.abilities : [];
  const abilities = [];
  for (const a of rawAbilities) {
    const abName = a?.ability?.name || '';
    const abUrl = a?.ability?.url || '';
    const isHidden = !!a?.is_hidden;
    const description = await fetchAbilityDescription(abUrl);
    abilities.push({ name: abName, isHidden, description });
  }

  // types: ['grass','poison']
  const types = (data.types || []).map(t => t?.type?.name).filter(Boolean);

  return { id, name, spriteUrl, stats, abilities, types };
}

async function getTypeMap(queryInterface) {
  const [rows] = await queryInterface.sequelize.query('SELECT id, name FROM "Types";');
  const map = {};
  for (const r of rows) map[r.name] = r.id;
  return map;
}

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// Cast helper untuk JSONB (hindari error Invalid value {…})
function toJsonbLiteral(Sequelize, obj) {
  const json = JSON.stringify(obj).replace(/'/g, "''");
  return Sequelize.literal(`'${json}'::jsonb`);
}

module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    return queryInterface.sequelize.transaction(async (t) => {
      const typeMap = await getTypeMap(queryInterface);

      const ids = Array.from({ length: 151 }, (_, i) => i + 1);
      const batchSize = 15; // sedikit lebih kecil karena ada extra fetch ke ability
      const pokemons = [];

      for (let i = 0; i < ids.length; i += batchSize) {
        const slice = ids.slice(i, i + batchSize);
        const batch = await Promise.all(slice.map(id => fetchPokemon(id)));
        pokemons.push(...batch);
        await sleep(400); // jeda agak panjang krn fetch ability juga
      }

      const pokemonRows = pokemons.map(p => ({
        id: p.id,
        name: p.name,
        spriteUrl: p.spriteUrl,
        stats: toJsonbLiteral(Sequelize, p.stats),
        abilities: toJsonbLiteral(Sequelize, p.abilities),
        createdAt: now,
        updatedAt: now
      }));

      await queryInterface.bulkInsert('Pokemons', pokemonRows, { transaction: t });

      const ptRows = [];
      for (const p of pokemons) {
        for (const tname of p.types) {
          const typeId = typeMap[tname];
          if (!typeId) continue;
          ptRows.push({
            PokemonId: p.id,
            TypeId: typeId,
            createdAt: now,
            updatedAt: now
          });
        }
      }

      if (ptRows.length) {
        await queryInterface.bulkInsert('PokemonTypes', ptRows, { transaction: t });
      }
    });
  },

  async down(queryInterface, Sequelize) {
    return queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkDelete('PokemonTypes', {
        PokemonId: { [Sequelize.Op.between]: [1, 151] }
      }, { transaction: t });

      await queryInterface.bulkDelete('Pokemons', {
        id: { [Sequelize.Op.between]: [1, 151] }
      }, { transaction: t });
    });
  }
};
