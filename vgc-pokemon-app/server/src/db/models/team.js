'use strict';
module.exports = (sequelize, DataTypes) => {
  const Team = sequelize.define('Team', {
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  }, { tableName: 'Teams' });

  Team.associate = (models) => {
    Team.belongsTo(models.User, { foreignKey: 'UserId' });
    Team.hasMany(models.TeamMember, { foreignKey: 'TeamId', onDelete: 'CASCADE', hooks: true });
  };

  return Team;
};
