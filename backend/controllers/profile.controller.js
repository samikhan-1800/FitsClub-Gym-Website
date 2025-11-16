const { getPool, sql } = require('../config/db.config');
const fs = require('fs');
const path = require('path');

const getProfile = async (req, res) => {
  try {
    const pool = await getPool();
    const request = pool.request();
    const result = await request
      .input('userId', sql.Int, req.userId)
      .query('SELECT id, fullName, email, membershipType, avatar FROM Users WHERE id = @userId');
    if (result.recordset.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, user: result.recordset[0] });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ success: false, message: 'Error fetching profile' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { fullName, membershipType } = req.body;

    const pool = await getPool();
    const request = pool.request();
    const result = await request
      .input('userId', sql.Int, req.userId)
      .input('fullName', sql.NVarChar, fullName)
      .input('membershipType', sql.VarChar, membershipType)
      .query(`
        UPDATE Users
        SET fullName = @fullName,
            membershipType = @membershipType
        WHERE id = @userId;
        
        SELECT id, fullName, email, membershipType, avatar
        FROM Users
        WHERE id = @userId;
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found!'
      });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully!',
      user: result.recordset[0]
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({
      success: false,
      message: 'Error updating profile!'
    });
  }
};

const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded!'
      });
    }

    // Get the file path
    const filePath = req.file.path;
    const fileUrl = `/uploads/${req.file.filename}`;

    // Update user's avatar in database
    const pool = await getPool();
    const request = pool.request();
    const result = await request
      .input('userId', sql.Int, req.userId)
      .input('avatar', sql.VarChar(255), fileUrl)
      .query(`
        UPDATE Users
        SET avatar = @avatar
        WHERE id = @userId;
        
        SELECT id, fullName, email, membershipType, avatar
        FROM Users
        WHERE id = @userId;
      `);

    if (result.rowsAffected[0] === 0) {
      // Delete the uploaded file if user not found
      fs.unlinkSync(filePath);
      return res.status(404).json({
        success: false,
        message: 'User not found!'
      });
    }

    res.json({
      success: true,
      message: 'Avatar uploaded successfully!',
      user: result.recordset[0]
    });
  } catch (err) {
    console.error('Upload avatar error:', err);
    // Delete the uploaded file if there's an error
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({
      success: false,
      message: 'Error uploading avatar!'
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadAvatar
}; 