const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getPool, sql } = require('../config/db.config');

const register = async (req, res) => {
  try {
    const { fullName, email, password, membershipType } = req.body;
    const pool = await getPool();
    const request = pool.request();
    const hashedPassword = await bcrypt.hash(password, 10);
    await request
      .input('fullName', sql.NVarChar, fullName)
      .input('email', sql.NVarChar, email)
      .input('password', sql.NVarChar, hashedPassword)
      .input('membershipType', sql.NVarChar, membershipType)
      .query('INSERT INTO Users (fullName, email, password, membershipType) VALUES (@fullName, @email, @password, @membershipType)');
    res.json({ success: true });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ success: false, message: 'Error registering user!' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const pool = await getPool();
    const request = pool.request();
    const result = await request
      .input('email', sql.VarChar, email)
      .query('SELECT * FROM Users WHERE email = @email COLLATE SQL_Latin1_General_CP1_CI_AS');

    const user = result.recordset[0];

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found!'
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid password!'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        membershipType: user.membershipType,
        isAdmin: user.isAdmin
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({
      success: false,
      message: 'Error logging in!'
    });
  }
};

const getProfile = async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request()
            .input('id', sql.Int, req.user.id)
            .query('SELECT * FROM Users WHERE id = @id');
        if (!result.recordset[0]) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.json({ success: true, user: result.recordset[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error loading profile' });
    }
};

module.exports = {
  register,
  login,
  getProfile
}; 