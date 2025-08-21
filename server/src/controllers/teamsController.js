const { Team, TeamMember, Pokemon, User } = require('../models');
const { Op } = require('sequelize');

// GET /api/teams/public?search=&owner=&page=&pageSize=
exports.listPublic = async (req, res, next) => {
  try {
    const { search = '', owner = '', page = 1, pageSize = 20 } = req.query;

    const whereTeam = { isPublic: true };
    if (search) whereTeam.name = { [Op.iLike]: `%${search}%` };

    const includeUser = {
      model: User,
      attributes: ['id', 'name'],
      required: !!owner
    };
    if (owner) includeUser.where = { name: { [Op.iLike]: `%${owner}%` } };

    const limit = Math.max(parseInt(pageSize) || 20, 1);
    const offset = (Math.max(parseInt(page) || 1, 1) - 1) * limit;

    const { rows, count } = await Team.findAndCountAll({
      where: whereTeam,
      include: [includeUser],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
      distinct: true
    });

    res.json({ data: rows, page: Number(page), pageSize: limit, total: count, totalPages: Math.ceil(count / limit) });
  } catch (err) {
    next(err);
  }
};

// GET /api/teams/mine?search=&page=&pageSize=
exports.listMine = async (req, res, next) => {
  try {
    const { search = '', page = 1, pageSize = 20 } = req.query;
    const whereTeam = { UserId: req.user.id };
    if (search) whereTeam.name = { [Op.iLike]: `%${search}%` };

    const limit = Math.max(parseInt(pageSize) || 20, 1);
    const offset = (Math.max(parseInt(page) || 1, 1) - 1) * limit;

    const { rows, count } = await Team.findAndCountAll({
      where: whereTeam,
      include: [{ model: User, attributes: ['id', 'name'] }],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
      distinct: true
    });

    res.json({ data: rows, page: Number(page), pageSize: limit, total: count, totalPages: Math.ceil(count / limit) });
  } catch (err) {
    next(err);
  }
};

// POST /api/teams  { name, description, isPublic }
exports.create = async (req, res, next) => {
  try {
    const { name, description = null, isPublic = true } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });

    const team = await Team.create({
      UserId: req.user.id,
      name,
      description,
      isPublic: !!isPublic
    });

    res.status(201).json(team);
  } catch (err) {
    next(err);
  }
};

// PUT /api/teams/:id  { name?, description?, isPublic? }
exports.update = async (req, res, next) => {
  try {
    const { name, description, isPublic } = req.body;

    if (name != null) req.team.name = name;
    if (description != null) req.team.description = description;
    if (isPublic != null) req.team.isPublic = !!isPublic;

    await req.team.save();
    res.json(req.team);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/teams/:id
exports.destroy = async (req, res, next) => {
  try {
    await req.team.destroy();
    res.json({ message: 'Team deleted' });
  } catch (err) {
    next(err);
  }
};

// GET /api/teams/:id (public only, atau milik sendiri)
exports.getById = async (req, res, next) => {
  try {
    const id = req.params.id;

    const team = await Team.findByPk(id, {
      include: [
        { model: User, attributes: ['id', 'name'] },
        {
          model: TeamMember,
          include: [{ model: Pokemon, attributes: ['id', 'name', 'spriteUrl', 'stats'] }],
          order: [['slot', 'ASC']]
        }
      ]
    });
    if (!team) return res.status(404).json({ message: 'Team not found' });

    const isOwner = req.user && String(team.UserId) === String(req.user.id);
    if (!team.isPublic && !isOwner) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    res.json(team);
  } catch (err) {
    next(err);
  }
};

// PUT /api/teams/:id/members/:slot  { pokemonId, ability? }
// - Upsert member di slot (1..4)
// - Kalau pokemonId null/undefined -> hapus slot tsb
exports.setMember = async (req, res, next) => {
  const t = await Team.sequelize.transaction();
  try {
    const teamId = req.params.id;
    const slot = Number(req.params.slot);
    const { pokemonId, ability = null } = req.body;

    if (!(slot >= 1 && slot <= 4)) {
      await t.rollback();
      return res.status(400).json({ message: 'Slot must be 1..4' });
    }

    // pastikan team dari ensureTeamOwner
    if (!req.team || String(req.team.id) !== String(teamId)) {
      await t.rollback();
      return res.status(404).json({ message: 'Team not found' });
    }

    if (pokemonId == null) {
      // hapus slot
      await TeamMember.destroy({ where: { TeamId: teamId, slot }, transaction: t });
      await t.commit();
      return res.json({ message: `Slot ${slot} cleared` });
    }

    // validasi pokemon exist
    const poke = await Pokemon.findByPk(pokemonId);
    if (!poke) {
      await t.rollback();
      return res.status(400).json({ message: 'Invalid pokemonId' });
    }

    // upsert
    const [member, created] = await TeamMember.findOrCreate({
      where: { TeamId: teamId, slot },
      defaults: { PokemonId: poke.id, ability },
      transaction: t
    });

    if (!created) {
      member.PokemonId = poke.id;
      member.ability = ability;
      await member.save({ transaction: t });
    }

    await t.commit();

    const refreshed = await TeamMember.findOne({
      where: { TeamId: teamId, slot },
      include: [{ model: Pokemon, attributes: ['id', 'name', 'spriteUrl', 'stats'] }]
    });

    res.json({ message: 'Slot updated', data: refreshed });
  } catch (err) {
    await t.rollback();
    next(err);
  }
};
