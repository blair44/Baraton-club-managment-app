const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const clubsController = require('../controllers/clubs.controller');

router.get('/', clubsController.list);
router.get('/:clubId', clubsController.get);
router.post('/', authMiddleware, requireRole(['admin','leader']), clubsController.create);
router.put('/:clubId', authMiddleware, requireRole(['admin','leader']), clubsController.update);
router.delete('/:clubId', authMiddleware, requireRole(['admin']), clubsController.remove);

module.exports = router;
