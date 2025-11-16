const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const { getPool, sql } = require('../config/db.config');

dotenv.config();

const verifyToken = async (req, res, next) => {
  const token = req.headers['x-access-token'] || req.headers['authorization'];

  if (!token) {
    return res.status(403).json({
      success: false,
      message: 'No token provided!'
    });
  }

  try {
    const decoded = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET);

    // Fetch the full user from the database
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, decoded.id)
      .query('SELECT * FROM Users WHERE id = @id');
    const user = result.recordset[0];
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found!'
      });
    }
    req.user = user;         // Attach the full user object
    req.userId = user.id;    // Attach the user ID for compatibility
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized!'
    });
  }
};

module.exports = {
  verifyToken
};