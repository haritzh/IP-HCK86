'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // JSONB array of { name, isHidden, description }
    await queryInterface.addColumn('Pokemons', 'abilities', {
      type: Sequelize.JSONB,
      allowNull: false,
      defaultValue: []  // biar aman untuk data lama/insert awal
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Pokemons', 'abilities');
  }
};
