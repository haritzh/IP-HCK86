'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    const typeNames = [
      'normal','fire','water','electric','grass','ice',
      'fighting','poison','ground','flying','psychic',
      'bug','rock','ghost','dragon','dark','steel','fairy'
    ];

    const rows = typeNames.map(name => ({
      name,
      createdAt: now,
      updatedAt: now
    }));

    await queryInterface.bulkInsert('Types', rows, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Types', null, {});
  }
};
