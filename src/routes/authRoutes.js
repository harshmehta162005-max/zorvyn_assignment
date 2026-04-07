const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const userValidation = require('../validations/userValidation');

// Public routes for auth
router.post('/register', validate(userValidation.create), userController.register);
router.post('/login', userController.login);

// Protected routes for auth
router.get('/profile', authenticate, userController.getUserProfile);

module.exports = router;
