const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const announcementsController = require('../controllers/announcements.controller');

router.post('/', authMiddleware, requireRole(['leader','admin']), announcementsController.create);
router.get('/', authMiddleware, announcementsController.list);

module.exports = router;
