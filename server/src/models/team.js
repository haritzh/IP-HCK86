'use strict';
module.exports = (sequelize, DataTypes) => {
  const Team = sequelize.define('Team', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    UserId: { type: DataTypes.UUID, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    isPublic: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  }, {
    tableName: 'Teams',
  });

  Team.associate = (models) => {
    Team.belongsTo(models.User, { foreignKey: 'UserId' });
    Team.hasMany(models.TeamMember, { foreignKey: 'TeamId', onDelete: 'CASCADE' });
    Team.hasMany(models.AISuggestion, { foreignKey: 'TeamId' });
  };

  return Team;
};
