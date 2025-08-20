// src/controllers/teamsController.js
const { Team, User } = require('../models');
const { Op } = require('sequelize');

// List semua team publik (bisa filter nama team & nama owner)
exports.listPublic = async (req, res, next) => {
  try {
    const { search = '', owner = '', page = 1, pageSize = 20 } = req.query;

    const whereTeam = { isPublic: true };
    if (search) whereTeam.name = { [Op.iLike]: `%${search}%` };

    const includeUser = {
      model: User,
      attributes: ['id', 'name'],
      required: !!owner,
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
      distinct: true,
    });

    res.json({ data: rows, page: Number(page), pageSize: limit, total: count, totalPages: Math.ceil(count / limit) });
  } catch (err) {
    next(err);
  }
};

// List team milik user login (filter nama team)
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
      distinct: true,
    });

    res.json({ data: rows, page: Number(page), pageSize: limit, total: count, totalPages: Math.ceil(count / limit) });
  } catch (err) {
    next(err);
  }
};
