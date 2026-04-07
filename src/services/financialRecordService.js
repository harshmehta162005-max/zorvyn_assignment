const FinancialRecord = require('../models/FinancialRecord');
const { Op } = require('sequelize');

const financialRecordService = {
  async createRecord(recordData, userId) {
    return await FinancialRecord.create({
      ...recordData,
      userId,
    });
  },

  async getRecords(filters = {}, userId, role) {
    const where = {};

    // Data Ownership: Non-admins can only see their own records
    if (role !== 'Admin') {
      where.userId = userId;
    }
    
    // Date Range
    const dateFilters = {};
    if (filters.dateFrom) dateFilters[Op.gte] = filters.dateFrom;
    if (filters.dateTo) dateFilters[Op.lte] = filters.dateTo;
    if (Object.keys(dateFilters).length > 0) {
      where.date = dateFilters;
    }

    if (filters.category) {
      where.category = filters.category;
    }
    if (filters.type) {
      where.type = filters.type;
    }

    // Search in category or notes
    if (filters.search) {
      where[Op.or] = [
        { category: { [Op.like]: `%${filters.search}%` } },
        { notes: { [Op.like]: `%${filters.search}%` } }
      ];
    }

    const page = parseInt(filters.page) || 1;
    const limit = parseInt(filters.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows } = await FinancialRecord.findAndCountAll({ 
      where,
      limit,
      offset,
      order: [['date', 'DESC']]
    });

    return {
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      records: rows
    };
  },

  async getRecordById(id, userId, role) {
    const record = await FinancialRecord.findByPk(id);
    if (!record) return null;

    if (role !== 'Admin' && record.userId.toString() !== userId.toString()) {
      throw new Error('Unauthorized: You do not have permission to view this record');
    }

    return record;
  },

  async updateRecord(id, updateData, userId, role) {
    const record = await FinancialRecord.findByPk(id);
    if (!record) throw new Error('Financial record not found');
    
    // Authorization check: Only owner or Admin can update
    if (role !== 'Admin' && record.userId !== userId) {
      throw new Error('Access denied. You do not own this record.');
    }
    
    await record.update(updateData);
    return record;
  },

  async deleteRecord(id, userId, role) {
    const record = await FinancialRecord.findByPk(id);
    if (!record) return false;
    
    // Authorization check: Only owner or Admin can delete
    if (role !== 'Admin' && record.userId !== userId) {
      throw new Error('Access denied. You do not own this record.');
    }
    
    await record.destroy();
    return true;
  },

  async getDashboardSummary(userId, role) {
    const where = {};
    
    // Data Ownership: Non-admins can only see their own summary
    if (role !== 'Admin') {
      where.userId = userId;
    }

    const records = await FinancialRecord.findAll({ where });
    
    let totalIncome = 0;
    let totalExpenses = 0;
    const categoryTotals = {};
    const recentActivity = [];

    records.forEach(record => {
      const amount = parseFloat(record.amount);
      if (record.type === 'income') {
        totalIncome += amount;
      } else {
        totalExpenses += amount;
      }

      if (!categoryTotals[record.category]) {
        categoryTotals[record.category] = 0;
      }
      categoryTotals[record.category] += record.type === 'income' ? amount : -amount;
    });

    // Get 5 most recent records
    const sortedRecords = [...records].sort((a, b) => new Date(b.date) - new Date(a.date));
    const recent = sortedRecords.slice(0, 5).map(r => ({
      id: r.id,
      amount: r.amount,
      type: r.type,
      category: r.category,
      date: r.date
    }));

    return {
      totalIncome,
      totalExpenses,
      netBalance: totalIncome - totalExpenses,
      categoryTotals,
      recentActivity: recent
    };
  }
};

module.exports = financialRecordService;