'use strict';
module.exports = (sequelize, DataTypes) => {
  const TeamMember = sequelize.define('TeamMember', {
    TeamId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    slot: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 4 }
    },
    pokemonName: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, { tableName: 'TeamMembers' });

  TeamMember.associate = (models) => {
    TeamMember.belongsTo(models.Team, { foreignKey: 'TeamId' });
  };

  return TeamMember;
};
