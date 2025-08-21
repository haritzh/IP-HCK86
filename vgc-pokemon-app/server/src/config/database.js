module.exports = {
  development: {
    username: "postgres",
    password: "postgres",
    database: "vgc_app",
    host: "127.0.0.1",
    dialect: "postgres"
  },
  test: {
    username: "postgres",
    password: "postgres",
    database: "vgc_app_test",
    host: "127.0.0.1",
    dialect: "postgres"
  },
  production: {
    use_env_variable: "vgc_app_DATABASE_URL",
    dialect: "postgres",
    dialectOptions: {
      ssl: false
    }
  }
}
