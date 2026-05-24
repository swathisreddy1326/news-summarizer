// backend/routes/news.js
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const ctrl = () => require('../controllers/index');

router.get('/', authMiddleware, (req, res, next) => ctrl().fetchNews(req, res, next));
router.get('/search', authMiddleware, (req, res, next) => ctrl().searchNews(req, res, next));
router.get('/trending', authMiddleware, (req, res, next) => ctrl().getTrending(req, res, next));
router.post('/summarize', authMiddleware, (req, res, next) => ctrl().summarizeArticle(req, res, next));

module.exports = router;
