'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('TeamMembers', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4, // ❗ UUID v4
        allowNull: false,
      },
      TeamId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Teams', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE', // ❗ hapus team -> hapus membernya
      },
      slot: {
        type: Sequelize.INTEGER,
        allowNull: false, // ❗ wajib 1..4 (tambahkan CHECK di bawah)
      },
      PokemonId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Pokemons', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT', // 🧠 jangan hapus pokemon master data sembarangan
      },
      ability: {
        type: Sequelize.STRING, // opsional, deskripsi singkat
        allowNull: true,
      },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
    });

    // ❗ Unique (TeamId, slot) → satu slot hanya satu member
    await queryInterface.addConstraint('TeamMembers', {
      fields: ['TeamId', 'slot'],
      type: 'unique',
      name: 'uq_teammembers_teamid_slot',
    });

    // ❗ CHECK slot antara 1..4 (Postgres)
    await queryInterface.sequelize.query(
      'ALTER TABLE "TeamMembers" ADD CONSTRAINT "chk_teammembers_slot_1_4" CHECK ("slot" BETWEEN 1 AND 4);'
    );
  },

  async down(queryInterface) {
    // Hapus constraint manual dulu supaya aman di beberapa versi PG
    await queryInterface.sequelize.query(
      'ALTER TABLE "TeamMembers" DROP CONSTRAINT IF EXISTS "chk_teammembers_slot_1_4";'
    );
    await queryInterface.removeConstraint('TeamMembers', 'uq_teammembers_teamid_slot').catch(() => {});
    await queryInterface.dropTable('TeamMembers');
  },
};
