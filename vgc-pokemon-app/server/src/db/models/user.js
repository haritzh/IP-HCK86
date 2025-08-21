'use strict';
const bcrypt = require('bcryptjs');
module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: true }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: true // nullable untuk Google OAuth
    },
    displayName: DataTypes.STRING,
    googleId: DataTypes.STRING
  }, {
    hooks: {
      beforeCreate: async (user) => {
        // ❗ Hash saat register biasa
        if (user.password) user.password = await bcrypt.hash(user.password, 10);
      }
    },
    tableName: 'Users'
  });

  User.associate = (models) => {
    User.hasMany(models.Team, { foreignKey: 'UserId' });
  };

  User.prototype.checkPassword = function (plain) {
    if (!this.password) return false;
    return bcrypt.compareSync(plain, this.password);
  };

  return User;
};
