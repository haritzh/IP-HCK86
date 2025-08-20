'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // 🧠 N–M: dual type otomatis via 2 baris
    await queryInterface.createTable('PokemonTypes', {
      PokemonId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Pokemons', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      TypeId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Types', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
    });

    await queryInterface.addConstraint('PokemonTypes', {
      fields: ['PokemonId', 'TypeId'],
      type: 'primary key',
      name: 'pk_pokemontypes_pokemonid_typeid',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('PokemonTypes');
  },
};
