// backend/controllers/authController.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (userId, role) =>
  jwt.sign({ userId, role }, process.env.JWT_SECRET, { expiresIn: '7d' });

const register = async (req, res, next) => {
  try {
    const { name, email, password, categories } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const user = await User.create({
      name, email, password,
      preferences: { categories: categories || ['technology', 'business'] }
    });
    const token = generateToken(user._id, user.role);
    res.status(201).json({
      message: 'Account created successfully', token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, preferences: user.preferences, avatar: user.avatar }
    });
  } catch (err) { next(err); }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    if (!user.isActive) return res.status(403).json({ error: 'Account deactivated' });
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });
    const token = generateToken(user._id, user.role);
    res.json({
      message: 'Login successful', token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, preferences: user.preferences, avatar: user.avatar, bookmarks: user.bookmarks, history: user.history }
    });
  } catch (err) { next(err); }
};

const getMe = (req, res) => res.json({ user: req.user });

module.exports = { register, login, getMe };
