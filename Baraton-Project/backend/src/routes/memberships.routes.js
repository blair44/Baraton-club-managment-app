const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const membershipsController = require('../controllers/memberships.controller');

router.post('/', authMiddleware, membershipsController.requestJoin);
router.get('/', authMiddleware, membershipsController.list);
router.put('/:membershipId', authMiddleware, requireRole(['admin','leader']), membershipsController.update);
router.delete('/:membershipId', authMiddleware, membershipsController.remove);

module.exports = router;
