// backend/routes/user.js
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const ctrl = () => require('../controllers/index');

router.use(authMiddleware);

router.get('/profile', (req, res, next) => ctrl().getProfile(req, res, next));
router.put('/profile', (req, res, next) => ctrl().updateProfile(req, res, next));
router.get('/avatar-upload-url', (req, res, next) => ctrl().getAvatarUploadUrl(req, res, next));
router.post('/bookmark', (req, res, next) => ctrl().addBookmark(req, res, next));
router.get('/bookmarks', (req, res, next) => ctrl().getBookmarks(req, res, next));
router.get('/history', (req, res, next) => ctrl().getHistory(req, res, next));
router.post('/history', (req, res, next) => ctrl().addToHistory(req, res, next));

module.exports = router;
