// backend/routes/admin.js
const express = require('express');
const router = express.Router();
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const ctrl = () => require('../controllers/index');

router.use(authMiddleware, adminMiddleware);

router.get('/users', (req, res, next) => ctrl().getUsers(req, res, next));
router.patch('/users/:userId/role', (req, res, next) => ctrl().updateUserRole(req, res, next));
router.patch('/users/:userId/status', (req, res, next) => ctrl().toggleUserStatus(req, res, next));
router.get('/analytics', (req, res, next) => ctrl().getAnalytics(req, res, next));

module.exports = router;
