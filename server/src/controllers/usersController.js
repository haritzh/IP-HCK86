const { User, Team } = require('../models');
const { Op } = require('sequelize');

// GET /api/users/search?search=&page=&pageSize=
exports.searchUsers = async (req, res, next) => {
  try {
    const { search = '', page = 1, pageSize = 20 } = req.query;

    const where = {};
    if (search) where.name = { [Op.iLike]: `%${search}%` };

    const limit = Math.max(parseInt(pageSize) || 20, 1);
    const offset = (Math.max(parseInt(page) || 1, 1) - 1) * limit;

    const { rows, count } = await User.findAndCountAll({
      where,
      attributes: ['id', 'name'],
      order: [['name', 'ASC']],
      limit,
      offset
    });

    res.json({ data: rows, page: Number(page), pageSize: limit, total: count, totalPages: Math.ceil(count / limit) });
  } catch (err) {
    next(err);
  }
};

// (opsional) GET /api/users/:id/teams-public?page=&pageSize=
exports.listUserPublicTeams = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { page = 1, pageSize = 20 } = req.query;

    const limit = Math.max(parseInt(pageSize) || 20, 1);
    const offset = (Math.max(parseInt(page) || 1, 1) - 1) * limit;

    const { rows, count } = await Team.findAndCountAll({
      where: { UserId: id, isPublic: true },
      include: [{ model: require('../models').User, attributes: ['id', 'name'] }],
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
