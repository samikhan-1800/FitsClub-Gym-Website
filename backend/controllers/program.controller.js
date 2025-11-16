const { getPool, sql } = require('../config/db.config');

const getAllPrograms = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .query(`
        SELECT p.*, 
               (SELECT COUNT(*) FROM ProgramEnrollments WHERE programId = p.id) as enrolledCount
        FROM Programs p
        ORDER BY p.name
      `);

    res.json({
      success: true,
      programs: result.recordset
    });
  } catch (err) {
    console.error('Get programs error:', err);
    res.status(500).json({
      success: false,
      message: 'Error fetching programs!'
    });
  }
};

const getEnrolledPrograms = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('userId', sql.Int, req.user.id)
      .query(`
        SELECT p.*, pe.enrolledDate
        FROM Programs p
        INNER JOIN ProgramEnrollments pe ON p.id = pe.programId
        WHERE pe.userId = @userId
        ORDER BY pe.enrolledDate DESC
      `);

    res.json({
      success: true,
      programs: result.recordset
    });
  } catch (err) {
    console.error('Get enrolled programs error:', err);
    res.status(500).json({
      success: false,
      message: 'Error fetching enrolled programs!'
    });
  }
};

const enrollInProgram = async (req, res) => {
  try {
    const { programId } = req.params;

    // Check if program exists
    const pool = await getPool();
    const programCheck = await pool.request()
      .input('programId', sql.Int, programId)
      .query('SELECT * FROM Programs WHERE id = @programId');

    if (programCheck.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Program not found!'
      });
    }

    // Check if already enrolled
    const enrollmentCheck = await pool.request()
      .input('userId', sql.Int, req.user.id)
      .input('programId', sql.Int, programId)
      .query('SELECT * FROM ProgramEnrollments WHERE userId = @userId AND programId = @programId');

    if (enrollmentCheck.recordset.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Already enrolled in this program!'
      });
    }

    // Enroll in program
    await pool.request()
      .input('userId', sql.Int, req.user.id)
      .input('programId', sql.Int, programId)
      .query(`
        INSERT INTO ProgramEnrollments (userId, programId, enrolledDate)
        VALUES (@userId, @programId, GETDATE())
      `);

    res.json({
      success: true,
      message: 'Successfully enrolled in program!'
    });
  } catch (err) {
    console.error('Enroll in program error:', err);
    res.status(500).json({
      success: false,
      message: 'Error enrolling in program!'
    });
  }
};

module.exports = {
  getAllPrograms,
  getEnrolledPrograms,
  enrollInProgram
}; 