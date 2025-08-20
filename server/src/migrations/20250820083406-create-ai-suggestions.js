'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('AISuggestions', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4, // ❗ UUID v4
        allowNull: false,
      },
      UserId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE', // hapus user -> hapus lognya
      },
      TeamId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: 'Teams', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL', // 🧠 kalau team dihapus, history tetap ada
      },
      inputContext: {
        type: Sequelize.JSONB, // mis. { slot1: 6, slot2: null, ... }
        allowNull: false,
      },
      suggestedPokemonId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Pokemons', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      reason: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      modelVersion: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
    });

    // Indeks opsional untuk query history cepat
    await queryInterface.addIndex('AISuggestions', ['UserId', 'createdAt'], {
      name: 'ix_aisuggestions_userid_createdat',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('AISuggestions', 'ix_aisuggestions_userid_createdat').catch(() => {});
    await queryInterface.dropTable('AISuggestions');
  },
};
