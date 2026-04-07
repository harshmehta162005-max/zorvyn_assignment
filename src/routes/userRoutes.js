const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const userValidation = require('../validations/userValidation');

// Admin only routes
router.post('/', authenticate, authorize('Admin'), validate(userValidation.create), userController.register);
router.get('/', authenticate, authorize('Admin'), userController.getAllUsers);
router.put('/:id', authenticate, authorize('Admin'), validate(userValidation.update), userController.updateUser);
router.patch('/:id', authenticate, authorize('Admin'), validate(userValidation.update), userController.updateUser);
router.patch('/:id/status', authenticate, authorize('Admin'), validate(userValidation.updateStatus), userController.updateStatus);
router.delete('/:id', authenticate, authorize('Admin'), userController.deleteUser);

module.exports = router;