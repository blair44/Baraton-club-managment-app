const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const adminController = require('../controllers/admin.controller');

router.get('/overview', authMiddleware, requireRole(['admin']), adminController.overview);

module.exports = router;
