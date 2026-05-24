// ============================================================
// backend/routes/auth.js
// ============================================================
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array().map(e => e.msg)
    });
  }
  next();
};

// Lazy-load controllers to avoid circular dependency issues
const getControllers = () => require('../controllers/index');

// POST /api/auth/register
router.post('/register', [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  validate
], (req, res, next) => getControllers().register(req, res, next));

// POST /api/auth/login
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
  validate
], (req, res, next) => getControllers().login(req, res, next));

// GET /api/auth/me
router.get('/me', require('../middleware/auth').authMiddleware, (req, res, next) => getControllers().getMe(req, res, next));

module.exports = router;
