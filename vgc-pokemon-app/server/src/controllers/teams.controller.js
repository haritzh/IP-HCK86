const { sequelize, Team, TeamMember } = require('../db/models');

/*
  ❗ Aturan: Tepat 4 anggota, duplikat diperbolehkan.
  🧠 Gunakan transaksi saat create/update agar konsisten.
*/
async function listAll(req, res, next) {
  try {
    const teams = await Team.findAll({
      include: [{ model: TeamMember, attributes: ['id','slot','pokemonName'] }],
      order: [['id','ASC'], [TeamMember, 'slot', 'ASC']]
    });
    res.json(teams);
  } catch (err) { next(err); }
}

async function listMine(req, res, next) {
  try {
    const teams = await Team.findAll({
      where: { UserId: req.user.id },
      include: [{ model: TeamMember, attributes: ['id','slot','pokemonName'] }],
      order: [['id','ASC'], [TeamMember, 'slot', 'ASC']]
    });
    res.json(teams);
  } catch (err) { next(err); }
}

async function detail(req, res, next) {
  try {
    const team = await Team.findOne({
      where: { id: req.params.id, UserId: req.user.id },
      include: [{ model: TeamMember, attributes: ['id','slot','pokemonName'] }],
      order: [[TeamMember, 'slot', 'ASC']]
    });
    if (!team) throw { name: 'NotFound', message: 'Team not found' };
    res.json(team);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { name, members } = req.body;
    if (!name) throw { name: 'BadRequest', message: 'name is required' };
    if (!Array.isArray(members) || members.length !== 4) throw { name: 'BadRequest', message: 'members must have exactly 4 items' };
    const team = await Team.create({ name, UserId: req.user.id }, { transaction: t });
    for (let i = 0; i < 4; i++) {
      const m = members[i];
      if (!m?.pokemonName) throw { name: 'BadRequest', message: 'pokemonName is required' };
      await TeamMember.create({ TeamId: team.id, slot: i + 1, pokemonName: m.pokemonName }, { transaction: t });
    }
    await t.commit();
    const result = await Team.findByPk(team.id, { include: [TeamMember] });
    res.status(201).json(result);
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function update(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { name, members } = req.body;
    const team = await Team.findOne({ where: { id: req.params.id, UserId: req.user.id } });
    if (!team) throw { name: 'NotFound', message: 'Team not found' };
    if (!name) throw { name: 'BadRequest', message: 'name is required' };
    if (!Array.isArray(members) || members.length !== 4) throw { name: 'BadRequest', message: 'members must have exactly 4 items' };
    team.name = name; await team.save({ transaction: t });
    await TeamMember.destroy({ where: { TeamId: team.id }, transaction: t });
    for (let i = 0; i < 4; i++) {
      const m = members[i];
      if (!m?.pokemonName) throw { name: 'BadRequest', message: 'pokemonName is required' };
      await TeamMember.create({ TeamId: team.id, slot: i + 1, pokemonName: m.pokemonName }, { transaction: t });
    }
    await t.commit();
    const result = await Team.findByPk(team.id, { include: [TeamMember] });
    res.json(result);
  } catch (err) { await t.rollback(); next(err); }
}

async function destroy(req, res, next) {
  try {
    const team = await Team.findOne({ where: { id: req.params.id, UserId: req.user.id } });
    if (!team) throw { name: 'NotFound', message: 'Team not found' };
    await team.destroy();
    res.status(204).end();
  } catch (err) { next(err); }
}

module.exports = { listAll, listMine, detail, create, update, destroy };
