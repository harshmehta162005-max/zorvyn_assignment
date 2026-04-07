const financialRecordService = require('../services/financialRecordService');

const financialController = {
  async createRecord(req, res) {
    try {
      const recordData = req.body;
      const record = await financialRecordService.createRecord(recordData, req.user.id);
      res.status(201).json({
        success: true,
        message: 'Financial record created successfully',
        record
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  },

  async getRecords(req, res) {
    try {
      const filters = req.query;
      const records = await financialRecordService.getRecords(filters, req.user.id, req.user.role);
      res.json({
        success: true,
        records
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  },

  async getRecordById(req, res) {
    try {
      const { id } = req.params;
      const record = await financialRecordService.getRecordById(id, req.user.id, req.user.role);
      if (!record) {
        return res.status(404).json({
          success: false,
          error: 'Record not found'
        });
      }
      res.json({
        success: true,
        record
      });
    } catch (error) {
      if (error.message.includes('Unauthorized') || error.message.includes('Access denied')) {
        return res.status(403).json({
          success: false,
          error: error.message
        });
      }
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  },

  async updateRecord(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const record = await financialRecordService.updateRecord(id, updateData, req.user.id, req.user.role);
      if (!record) {
        return res.status(404).json({
          success: false,
          error: 'Record not found'
        });
      }
      res.json({
        success: true,
        message: 'Record updated successfully',
        record
      });
    } catch (error) {
      if (error.message.includes('Unauthorized') || error.message.includes('Access denied')) {
        return res.status(403).json({
          success: false,
          error: error.message
        });
      }
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  },

  async deleteRecord(req, res) {
    try {
      const { id } = req.params;
      const success = await financialRecordService.deleteRecord(id, req.user.id, req.user.role);
      if (!success) {
        return res.status(404).json({
          success: false,
          error: 'Record not found'
        });
      }
      res.json({
        success: true,
        message: 'Record deleted successfully'
      });
    } catch (error) {
      if (error.message.includes('Unauthorized') || error.message.includes('Access denied')) {
        return res.status(403).json({
          success: false,
          error: error.message
        });
      }
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  },

  async getDashboardSummary(req, res) {
    try {
      const summary = await financialRecordService.getDashboardSummary(req.user.id, req.user.role);
      res.json({
        success: true,
        ...summary
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
};

module.exports = financialController;