const jwt = require('jsonwebtoken');
const { getPool, sql } = require('../config/db.config');

const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({ success: false, message: 'No token provided' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        const pool = await getPool();
        
        const result = await pool.request()
            .input('id', sql.Int, decoded.id)
            .query('SELECT * FROM Users WHERE id = @id');

        if (!result.recordset[0]) {
            return res.status(401).json({ success: false, message: 'User not found' });
        }

        req.user = result.recordset[0];
        next();
    } catch (err) {
        console.error('Auth error:', err);
        return res.status(401).json({ success: false, message: 'Invalid token' });
    }
};

const requireAdmin = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: 'Authentication required' });
        }

        if (!req.user.isAdmin) {
            return res.status(403).json({ success: false, message: 'Admin access required' });
        }

        next();
    } catch (err) {
        console.error('Admin check error:', err);
        return res.status(500).json({ success: false, message: 'Error checking admin status' });
    }
};

module.exports = {
    authenticateToken,
    requireAdmin
}; 