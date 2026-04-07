const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const FinancialRecord = sequelize.define('FinancialRecord', {
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      isDecimal: true,
    },
  },
  type: {
    type: DataTypes.ENUM('income', 'expense'),
    allowNull: false,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  paranoid: true
});

// Relationship: A User can have many FinancialRecords
User.hasMany(FinancialRecord, { foreignKey: 'userId' });
FinancialRecord.belongsTo(User, { foreignKey: 'userId' });

module.exports = FinancialRecord;