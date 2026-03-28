const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const attendanceController = require('../controllers/attendance.controller');

router.post('/sessions', authMiddleware, requireRole(['leader','admin']), attendanceController.createSession);
router.get('/sessions', authMiddleware, attendanceController.listSessions);
router.post('/records', authMiddleware, requireRole(['leader','admin']), attendanceController.bulkRecords);
router.get('/records', authMiddleware, attendanceController.getRecords);

module.exports = router;
