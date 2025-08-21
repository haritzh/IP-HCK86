'use strict';
const bcrypt = require('bcryptjs');
module.exports = {
  async up (queryInterface) {
    return queryInterface.bulkInsert('Users', [{
      email: 'ash@kanto.co',
      password: await bcrypt.hash('12345678', 10),
      displayName: 'Ash Ketchum',
      googleId: null,
      createdAt: new Date(),
      updatedAt: new Date()
    }]);
  },

  async down (queryInterface) {
    return queryInterface.bulkDelete('Users', { email: 'ash@kanto.co' });
  }
};
