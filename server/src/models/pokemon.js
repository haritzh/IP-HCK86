'use strict';
module.exports = (sequelize, DataTypes) => {
  const Pokemon = sequelize.define('Pokemon', {
    id: { type: DataTypes.INTEGER, primaryKey: true }, // Pokedex ID
    name: { type: DataTypes.STRING, allowNull: false },
    spriteUrl: { type: DataTypes.TEXT, allowNull: true },
    stats: { type: DataTypes.JSONB, allowNull: false },      // { hp, atk, def, spAtk, spDef, spd }
    abilities: { type: DataTypes.JSONB, allowNull: false },  // [{ name, isHidden, description }]
  }, {
    tableName: 'Pokemons',
  });

  Pokemon.associate = (models) => {
    Pokemon.belongsToMany(models.Type, {
      through: 'PokemonTypes',
      foreignKey: 'PokemonId',
      otherKey: 'TypeId',
    });
    Pokemon.hasMany(models.TeamMember, { foreignKey: 'PokemonId' });
    // log AI yang merefer ke pokemon ini (alias)
    Pokemon.hasMany(models.AISuggestion, { foreignKey: 'suggestedPokemonId', as: 'AiRefs' });
  };

  return Pokemon;
};
