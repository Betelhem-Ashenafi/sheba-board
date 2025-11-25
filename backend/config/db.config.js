module.exports = {
  HOST: "localhost",
  USER: "postgres",
  PASSWORD: "22192219",
  DB: "shebaboard",
  dialect: "postgres",
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
};
