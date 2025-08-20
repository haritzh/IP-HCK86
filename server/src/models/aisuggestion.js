'use strict';
module.exports = (sequelize, DataTypes) => {
  const AISuggestion = sequelize.define('AISuggestion', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    UserId: { type: DataTypes.UUID, allowNull: false },
    TeamId: { type: DataTypes.UUID, allowNull: true },
    inputContext: { type: DataTypes.JSONB, allowNull: false }, // state slot {1:6,2:null,...}
    suggestedPokemonId: { type: DataTypes.INTEGER, allowNull: false },
    reason: { type: DataTypes.TEXT, allowNull: true },
    modelVersion: { type: DataTypes.STRING, allowNull: true },
  }, {
    tableName: 'AISuggestions',
  });

  AISuggestion.associate = (models) => {
    AISuggestion.belongsTo(models.User, { foreignKey: 'UserId' });
    AISuggestion.belongsTo(models.Team, { foreignKey: 'TeamId' });
    AISuggestion.belongsTo(models.Pokemon, {
      foreignKey: 'suggestedPokemonId',
      as: 'suggestedPokemon',
    });
  };

  return AISuggestion;
};
