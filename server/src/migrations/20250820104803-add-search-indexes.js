'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // ⚡ Functional index untuk pencarian case-insensitive
    await queryInterface.sequelize.query('CREATE INDEX IF NOT EXISTS ix_pokemons_name_lower ON "Pokemons"(LOWER("name"));');
    await queryInterface.sequelize.query('CREATE INDEX IF NOT EXISTS ix_types_name_lower ON "Types"(LOWER("name"));'); // optional (unique sudah ada)
    await queryInterface.sequelize.query('CREATE INDEX IF NOT EXISTS ix_users_name_lower ON "Users"(LOWER("name"));');
    await queryInterface.sequelize.query('CREATE INDEX IF NOT EXISTS ix_teams_name_lower ON "Teams"(LOWER("name"));');

    // ⚡ Index join/filter
    await queryInterface.sequelize.query('CREATE INDEX IF NOT EXISTS ix_pokemontypes_typeid ON "PokemonTypes"("TypeId");');
    await queryInterface.sequelize.query('CREATE INDEX IF NOT EXISTS ix_pokemontypes_pokemonid ON "PokemonTypes"("PokemonId");');
    await queryInterface.sequelize.query('CREATE INDEX IF NOT EXISTS ix_teams_userid ON "Teams"("UserId");');
    await queryInterface.sequelize.query('CREATE INDEX IF NOT EXISTS ix_teams_ispublic_createdat ON "Teams"("isPublic","createdAt");');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS ix_pokemons_name_lower;');
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS ix_types_name_lower;');
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS ix_users_name_lower;');
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS ix_teams_name_lower;');

    await queryInterface.sequelize.query('DROP INDEX IF EXISTS ix_pokemontypes_typeid;');
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS ix_pokemontypes_pokemonid;');
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS ix_teams_userid;');
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS ix_teams_ispublic_createdat;');
  }
};
