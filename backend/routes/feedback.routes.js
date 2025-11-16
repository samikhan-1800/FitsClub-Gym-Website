const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db.config'); // Import getPool and sql from your config

// POST feedback
router.post('/', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'All fields required' });
    }

    const pool = await getPool();
    await pool.request()
      .input('name', sql.VarChar, name)
      .input('email', sql.VarChar, email)
      .input('message', sql.Text, message)
      .query('INSERT INTO feedback (name, email, message) VALUES (@name, @email, @message)');

    res.json({ success: true });
  } catch (err) {
    console.error('SQL error during feedback submission:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET all feedback (admin)
router.get('/', async (req, res) => {
  try {
    // Assuming you have admin authentication middleware here if needed
    
    const pool = await getPool();
    const result = await pool.request()
      .query('SELECT id, name, email, message, is_new, created_at FROM feedback ORDER BY created_at DESC');

    res.json({ success: true, feedbacks: result.recordset });
  } catch (err) {
    console.error('SQL error fetching feedback:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PATCH mark all as read
router.patch('/mark-read', async (req, res) => {
  try {
    // Assuming you have admin authentication middleware here if needed

    const pool = await getPool();
    await pool.request()
      .query('UPDATE feedback SET is_new = 0 WHERE is_new = 1');

    res.json({ success: true });
  } catch (err) {
    console.error('SQL error marking feedback as read:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET count of new feedback
router.get('/new-count', async (req, res) => {
  try {
     // Assuming you have admin authentication middleware here if needed

    const pool = await getPool();
    const result = await pool.request()
      .query('SELECT COUNT(*) AS count FROM feedback WHERE is_new = 1');

    const count = result.recordset.length > 0 ? result.recordset[0].count : 0;

    res.json({ success: true, count });
  } catch (err) {
    console.error('SQL error counting new feedback:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router; 