// backend/controllers/adminController.js
const User = require('../models/User');
const Article = require('../models/Article');

const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, role } = req.query;
    const query = {};
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
    if (role) query.role = role;

    const [users, total] = await Promise.all([
      User.find(query).select('-password').sort({ createdAt: -1 })
        .skip((page - 1) * limit).limit(parseInt(limit)),
      User.countDocuments(query)
    ]);
    res.json({ users, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

const updateUserRole = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
    if (userId === req.user._id.toString()) return res.status(400).json({ error: 'Cannot change your own role' });
    const user = await User.findByIdAndUpdate(userId, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ message: `Role updated to ${role}`, user });
  } catch (err) { next(err); }
};

const toggleUserStatus = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (userId === req.user._id.toString()) return res.status(400).json({ error: 'Cannot deactivate yourself' });
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ message: user.isActive ? 'User activated' : 'User deactivated', isActive: user.isActive });
  } catch (err) { next(err); }
};

const getAnalytics = async (req, res, next) => {
  try {
    const [totalUsers, activeUsers, totalArticles, topArticles, categoryStats, recentSignups] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ lastLogin: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }),
      Article.countDocuments(),
      Article.find().sort({ viewCount: -1 }).limit(5).select('title viewCount category'),
      Article.aggregate([{ $group: { _id: '$category', count: { $sum: 1 }, totalViews: { $sum: '$viewCount' } } }, { $sort: { totalViews: -1 } }]),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email createdAt role')
    ]);
    res.json({ overview: { totalUsers, activeUsers, totalArticles }, topArticles, categoryStats, recentSignups });
  } catch (err) { next(err); }
};

module.exports = { getUsers, updateUserRole, toggleUserStatus, getAnalytics };
