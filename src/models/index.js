const { sequelize } = require('../config/database');
const User = require('./User');
const FinancialRecord = require('./FinancialRecord');

// Define associations
User.hasMany(FinancialRecord, { foreignKey: 'userId', as: 'records' });
FinancialRecord.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = {
  sequelize,
  User,
  FinancialRecord,
};