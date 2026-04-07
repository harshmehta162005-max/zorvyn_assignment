process.env.NODE_ENV = 'test';
process.env.DATABASE_STORAGE = './database_test.sqlite';
process.env.JWT_SECRET = 'test-secret';
const sequelize = require('../src/config/database');

beforeAll(async () => {
  // Sync database
  await sequelize.sync({ force: true });
});


module.exports = {};