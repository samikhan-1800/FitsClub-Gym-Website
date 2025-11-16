const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticateToken } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(authenticateToken);

// Profile routes
router.get('/profile', userController.getProfile);

// Order routes
router.get('/orders', userController.getOrderHistory);
router.post('/orders', userController.createOrder);

module.exports = router; 