// ============================================================
// routes/auth.js
// ============================================================
const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers');
const { authMiddleware } = require('../middleware');
const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: 'Validation failed', details: errors.array().map(e => e.msg) });
  }
  next();
};

// POST /api/auth/register
router.post('/register', [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  validate,
], register);

// POST /api/auth/login
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
  validate,
], login);

// GET /api/auth/me
router.get('/me', authMiddleware, getMe);

module.exports = router;


// ============================================================
// routes/news.js
// ============================================================
const newsRouter = express.Router();
const { fetchNews, searchNews, summarizeArticle, getTrending } = require('../controllers');
const { authMiddleware, optionalAuth } = require('../middleware');

// GET /api/news?category=technology&page=1&pageSize=12
newsRouter.get('/', authMiddleware, fetchNews);

// GET /api/news/search?q=query
newsRouter.get('/search', authMiddleware, searchNews);

// GET /api/news/trending
newsRouter.get('/trending', authMiddleware, getTrending);

// POST /api/news/summarize
newsRouter.post('/summarize', authMiddleware, summarizeArticle);

module.exports = newsRouter;


// ============================================================
// routes/user.js
// ============================================================
const userRouter = express.Router();
const {
  getProfile, updateProfile, getAvatarUploadUrl,
  addBookmark, getBookmarks, getHistory, addToHistory
} = require('../controllers');
const { authMiddleware } = require('../middleware');

userRouter.use(authMiddleware); // All user routes require auth

// GET  /api/user/profile
userRouter.get('/profile', getProfile);

// PUT  /api/user/profile
userRouter.put('/profile', updateProfile);

// GET  /api/user/avatar-upload-url?fileType=image/jpeg
userRouter.get('/avatar-upload-url', getAvatarUploadUrl);

// POST /api/user/bookmark
userRouter.post('/bookmark', addBookmark);

// GET  /api/user/bookmarks
userRouter.get('/bookmarks', getBookmarks);

// GET  /api/user/history
userRouter.get('/history', getHistory);

// POST /api/user/history
userRouter.post('/history', addToHistory);

module.exports = userRouter;


// ============================================================
// routes/admin.js
// ============================================================
const adminRouter = express.Router();
const { getUsers, updateUserRole, toggleUserStatus, getAnalytics } = require('../controllers');
const { authMiddleware, adminMiddleware } = require('../middleware');

adminRouter.use(authMiddleware, adminMiddleware); // All admin routes require admin role

// GET  /api/admin/users
adminRouter.get('/users', getUsers);

// PATCH /api/admin/users/:userId/role
adminRouter.patch('/users/:userId/role', updateUserRole);

// PATCH /api/admin/users/:userId/status
adminRouter.patch('/users/:userId/status', toggleUserStatus);

// GET  /api/admin/analytics
adminRouter.get('/analytics', getAnalytics);

module.exports = adminRouter;
