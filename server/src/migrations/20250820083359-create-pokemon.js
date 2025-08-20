'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // ❗ cache Gen 1: id, name, spriteUrl, stats(JSONB)
    await queryInterface.createTable('Pokemons', {
      id: {
        type: Sequelize.INTEGER, //  pakai Pokedex ID
        primaryKey: true,
        allowNull: false,
      },
      name: {
        type: Sequelize.STRING, // lowercase dari API
        allowNull: false,
      },
      spriteUrl: {
        type: Sequelize.TEXT, // official artwork
        allowNull: true,
      },
      stats: {
        type: Sequelize.JSONB,
        allowNull: false,
      },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Pokemons');
  },
};
