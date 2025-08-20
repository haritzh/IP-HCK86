// src/controllers/usersController.js
const { User } = require('../models');
const { Op } = require('sequelize');

exports.searchUsers = async (req, res, next) => {
  try {
    const { search = '', page = 1, pageSize = 20 } = req.query;
    const where = {};
    if (search) where.name = { [Op.iLike]: `%${search}%` };

    const limit = Math.max(parseInt(pageSize) || 20, 1);
    const offset = (Math.max(parseInt(page) || 1, 1) - 1) * limit;

    const { rows, count } = await User.findAndCountAll({
      where,
      attributes: ['id', 'name'], // jaga privasi
      order: [['name', 'ASC']],
      limit,
      offset,
    });

    res.json({ data: rows, page: Number(page), pageSize: limit, total: count, totalPages: Math.ceil(count / limit) });
  } catch (err) {
    next(err);
  }
};
