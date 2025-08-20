const { Pokemon, Type } = require("../models");
const { Op } = require("sequelize");

exports.listPokemon = async (req, res, next) => {
  try {
    const { search = "", type = "", page = 1, pageSize = 20 } = req.query;

    const where = {};
    if (search) {
      where.name = { [Op.iLike]: `%${search}%` };
    }

    const include = [];
    if (type) {
      include.push({
        model: Type,
        where: { name: type.toLowerCase() },
        attributes: ["id", "name"],
        through: { attributes: [] },
        required: true,
      });
    } else {
      include.push({
        model: Type,
        attributes: ["id", "name"],
        through: { attributes: [] },
        required: false,
      });
    }

    const limit = Math.max(parseInt(pageSize) || 20, 1);
    const offset = (Math.max(parseInt(page) || 1, 1) - 1) * limit;

    const { rows, count } = await Pokemon.findAndCountAll({
      where,
      include,
      attributes: ["id", "name", "spriteUrl", "stats", "abilities"],
      order: [["id", "ASC"]],
      limit,
      offset,
      distinct: true,
    });

    res.json({
      data: rows,
      page: Number(page),
      pageSize: limit,
      total: count,
      totalPages: Math.ceil(count / limit),
    });
  } catch (err) {
    next(err);
  }
};

exports.getPokemonById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const pokemon = await Pokemon.findByPk(id, {
      attributes: ["id", "name", "spriteUrl", "stats", "abilities"],
      include: [
        {
          model: Type,
          attributes: ["id", "name"],
          through: { attributes: [] },
        },
      ],
    });

    if (!pokemon) {
      return res.status(404).json({ message: "Pokemon not found" });
    }

    res.json(pokemon);
  } catch (err) {
    next(err);
  }
};
