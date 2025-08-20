'use strict';
module.exports = (sequelize, DataTypes) => {
  const Type = sequelize.define('Type', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
  }, {
    tableName: 'Types',
  });

  Type.associate = (models) => {
    Type.belongsToMany(models.Pokemon, {
      through: 'PokemonTypes',
      foreignKey: 'TypeId',
      otherKey: 'PokemonId',
    });
  };

  return Type;
};
