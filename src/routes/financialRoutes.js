const express = require('express');
const router = express.Router();
const financialController = require('../controllers/financialController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const financialValidation = require('../validations/financialValidation');

// All financial routes require authentication
router.use(authenticate);

// Viewer, Analyst, Admin can view records and summary
router.get('/summary', authorize(['Viewer', 'Analyst', 'Admin']), financialController.getDashboardSummary);
router.get('/', authorize(['Viewer', 'Analyst', 'Admin']), financialController.getRecords);
router.get('/:id', authorize(['Viewer', 'Analyst', 'Admin']), financialController.getRecordById);

// Only Admin can create, update, and delete records
router.post('/', authorize('Admin'), validate(financialValidation.create), financialController.createRecord);
router.put('/:id', authorize('Admin'), validate(financialValidation.update), financialController.updateRecord);
router.patch('/:id', authorize('Admin'), validate(financialValidation.update), financialController.updateRecord);
router.delete('/:id', authorize('Admin'), financialController.deleteRecord);

module.exports = router;