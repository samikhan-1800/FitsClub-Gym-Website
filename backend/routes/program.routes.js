const express = require('express');
const router = express.Router();
const programController = require('../controllers/program.controller');
const { verifyToken } = require('../middleware/auth.middleware');

router.get('/', programController.getAllPrograms);
router.get('/enrolled', verifyToken, programController.getEnrolledPrograms);
router.post('/enroll/:programId', verifyToken, programController.enrollInProgram);

module.exports = router; 