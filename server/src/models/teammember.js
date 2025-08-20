'use strict';
module.exports = (sequelize, DataTypes) => {
  const TeamMember = sequelize.define('TeamMember', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    TeamId: { type: DataTypes.UUID, allowNull: false },
    slot: { type: DataTypes.INTEGER, allowNull: false }, // CHECK 1..4 ada di migration
    PokemonId: { type: DataTypes.INTEGER, allowNull: false },
    ability: { type: DataTypes.STRING, allowNull: true }, // deskripsi singkat
  }, {
    tableName: 'TeamMembers',
  });

  TeamMember.associate = (models) => {
    TeamMember.belongsTo(models.Team, { foreignKey: 'TeamId' });
    TeamMember.belongsTo(models.Pokemon, { foreignKey: 'PokemonId' });
  };

  return TeamMember;
};
