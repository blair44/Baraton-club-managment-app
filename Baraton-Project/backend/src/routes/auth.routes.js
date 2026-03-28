const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const authController = require('../controllers/auth.controller');

// POST /api/auth/sync - verify token and ensure user doc exists
router.post('/sync', authMiddleware, authController.sync);

module.exports = router;
