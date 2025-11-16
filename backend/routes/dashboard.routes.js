const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth.middleware');
const db = require('../config/db.config');

// Get user profile
router.get('/profile', verifyToken, async (req, res) => {
    try {
        const result = await db.query`
            SELECT id, fullName, email, membershipType, avatar
            FROM Users
            WHERE id = ${req.userId}
        `;

        if (result.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            user: result.recordset[0]
        });
    } catch (err) {
        console.error('Error fetching profile:', err);
        res.status(500).json({
            success: false,
            message: 'Error fetching profile'
        });
    }
});

// Get dashboard stats
router.get('/stats', verifyToken, async (req, res) => {
    try {
        // Get enrolled programs count
        const programsResult = await db.query`
            SELECT COUNT(*) as count
            FROM ProgramEnrollments
            WHERE userId = ${req.userId}
        `;

        // Get cart items count
        const cartResult = await db.query`
            SELECT COUNT(*) as count
            FROM Cart
            WHERE userId = ${req.userId}
        `;

        // Get recent orders count
        const ordersResult = await db.query`
            SELECT COUNT(*) as count
            FROM Orders
            WHERE userId = ${req.userId}
            AND orderDate >= DATEADD(day, -30, GETDATE())
        `;

        res.json({
            success: true,
            stats: {
                enrolledPrograms: programsResult.recordset[0].count,
                cartItems: cartResult.recordset[0].count,
                recentOrders: ordersResult.recordset[0].count
            }
        });
    } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard stats'
        });
    }
});

// Update user profile
router.put('/profile', verifyToken, async (req, res) => {
    const { fullName, membershipType, avatar } = req.body;

    try {
        await db.query`
            UPDATE Users
            SET fullName = ${fullName},
                membershipType = ${membershipType},
                avatar = ${avatar}
            WHERE id = ${req.userId}
        `;

        res.json({
            success: true,
            message: 'Profile updated successfully'
        });
    } catch (err) {
        console.error('Error updating profile:', err);
        res.status(500).json({
            success: false,
            message: 'Error updating profile'
        });
    }
});

module.exports = router; 