'use strict';
module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4,
    },
    email: {
      type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true }
    },
    password: { type: DataTypes.STRING, allowNull: true }, // nullable utk Google login
    googleId: { type: DataTypes.STRING, allowNull: true },
    name: { type: DataTypes.STRING, allowNull: true }, // PascalCase enforce di controller
    gender: { type: DataTypes.ENUM('Male','Female','Better not to say'), allowNull: true },
  }, {
    tableName: 'Users',
  });

  User.associate = (models) => {
    User.hasMany(models.Team, { foreignKey: 'UserId' });
    User.hasMany(models.AISuggestion, { foreignKey: 'UserId' });
  };

  return User;
};
