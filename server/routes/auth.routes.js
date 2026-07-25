const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { protect } = require('../middlewares/auth');

// Public routes
router.post('/login', authController.login);
router.post('/register', authController.register);

// Protected routes (example)
router.get('/me', protect, authController.getMe);

module.exports = router;
