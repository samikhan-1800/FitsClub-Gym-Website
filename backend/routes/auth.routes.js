const express = require('express');
const router = express.Router();
const { login, register } = require('../controllers/auth.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const userController = require('../controllers/user.controller');

router.post('/login', login);
router.post('/register', register);
router.get('/profile', verifyToken, userController.getProfile);

module.exports = router; 