const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const usersController = require('../controllers/users.controller');

router.get('/me', authMiddleware, usersController.me);
router.post('/', authMiddleware, usersController.upsert);

module.exports = router;
