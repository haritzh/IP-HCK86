const { Type } = require('../models');

exports.listTypes = async (req, res, next) => {
  try {
    const types = await Type.findAll({
      order: [['name', 'ASC']],
      attributes: ['id', 'name']
    });
    res.json(types);
  } catch (err) {
    next(err);
  }
};
