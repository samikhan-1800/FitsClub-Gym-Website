const express = require('express');
const router = express.Router();
const shopController = require('../controllers/shop.controller');
const { verifyToken } = require('../middleware/auth.middleware');

router.get('/products', shopController.getAllProducts);
router.get('/cart', verifyToken, shopController.getCart);
router.post('/cart/add', verifyToken, shopController.addToCart);
router.delete('/cart/remove/:productId', verifyToken, shopController.removeFromCart);
router.post('/orders', verifyToken, shopController.placeOrder);
router.get('/orders', verifyToken, shopController.getOrders);

module.exports = router; 