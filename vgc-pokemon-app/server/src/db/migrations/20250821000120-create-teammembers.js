'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('TeamMembers', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      TeamId: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'Teams', key: 'id' }, onDelete: 'CASCADE', onUpdate: 'CASCADE' },
      slot: { type: Sequelize.INTEGER, allowNull: false },
      pokemonName: { type: Sequelize.STRING, allowNull: false },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') }
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('TeamMembers');
  }
};
