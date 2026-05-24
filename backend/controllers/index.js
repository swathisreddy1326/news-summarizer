// barrel export — replaces old monolithic file
module.exports = {
  ...require('./authController'),
  ...require('./newsController'),
  ...require('./userController'),
  ...require('./adminController')
};

/* ---- OLD CODE BELOW (kept for reference, not executed) ----
// ============================================================
// controllers/authController.js
// ============================================================
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const crypto = require('crypto');

const generateToken = (userId, role) => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const register = async (req, res, next) => {
  try {
    const User = mongoose.model('User');
    const { name, email, password, categories } = req.body;

    if (await User.findOne({ email })) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const user = await User.create({
      name, email, password,
      preferences: { categories: categories || ['technology', 'business'] }
    });

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: {
        id: user._id, name: user.name, email: user.email,
        role: user.role, preferences: user.preferences, avatar: user.avatar
      }
    });
  } catch (err) { next(err); }
};

const login = async (req, res, next) => {
  try {
    const User = mongoose.model('User');
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ error: 'Account has been deactivated' });
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user._id, user.role);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id, name: user.name, email: user.email,
        role: user.role, preferences: user.preferences, avatar: user.avatar,
        bookmarks: user.bookmarks, history: user.history
      }
    });
  } catch (err) { next(err); }
};

const getMe = async (req, res) => {
  res.json({ user: req.user });
};


// ============================================================
// controllers/newsController.js
// ============================================================
const axios = require('axios');
const Anthropic = require('@anthropic-ai/sdk');
const md5 = require('md5');

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Fetch news from NewsAPI
const fetchNews = async (req, res, next) => {
  try {
    const {
      category = 'general', page = 1, pageSize = 12, country = 'us'
    } = req.query;

    const response = await axios.get('https://newsapi.org/v2/top-headlines', {
      params: {
        category, page, pageSize, country,
        apiKey: process.env.NEWSAPI_KEY,
      },
      timeout: 8000,
    });

    const articles = response.data.articles
      .filter(a => a.title && a.url && a.title !== '[Removed]')
      .map(a => ({
        articleId: md5(a.url),
        title: a.title,
        description: a.description,
        url: a.url,
        imageUrl: a.urlToImage,
        source: { name: a.source?.name, domain: new URL(a.url).hostname },
        author: a.author,
        publishedAt: a.publishedAt,
        category,
      }));

    // Track article views in DB (async, don't await)
    trackArticleViews(articles).catch(() => {});

    res.json({
      articles,
      totalResults: response.data.totalResults,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
    });
  } catch (err) {
    if (err.response?.status === 429) {
      return res.status(429).json({ error: 'News API rate limit reached. Try again later.' });
    }
    next(err);
  }
};

// Search news
const searchNews = async (req, res, next) => {
  try {
    const { q, page = 1, pageSize = 10, sortBy = 'relevancy', from } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters' });
    }

    const params = {
      q: q.trim(), page, pageSize, sortBy,
      apiKey: process.env.NEWSAPI_KEY,
      language: 'en',
    };
    if (from) params.from = from;

    const response = await axios.get('https://newsapi.org/v2/everything', {
      params, timeout: 8000
    });

    const articles = response.data.articles
      .filter(a => a.title && a.url && a.title !== '[Removed]')
      .map(a => ({
        articleId: md5(a.url),
        title: a.title,
        description: a.description,
        url: a.url,
        imageUrl: a.urlToImage,
        source: { name: a.source?.name },
        author: a.author,
        publishedAt: a.publishedAt,
      }));

    res.json({ articles, totalResults: response.data.totalResults, query: q });
  } catch (err) { next(err); }
};

// AI Summarize article
const summarizeArticle = async (req, res, next) => {
  try {
    const { title, description, content, url, articleId } = req.body;

    if (!title) return res.status(400).json({ error: 'Article title is required' });

    // Check cache
    const Article = mongoose.model('Article');
    const cached = await Article.findOne({ articleId });
    if (cached?.summary?.bullets?.length > 0) {
      return res.json({ summary: cached.summary, sentiment: cached.sentiment, cached: true });
    }

    const articleText = [title, description, content].filter(Boolean).join('\n\n');

    // Call Anthropic API
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: `Analyze this news article and respond ONLY with valid JSON (no markdown):

Article:
${articleText.substring(0, 3000)}

Return this exact JSON structure:
{
  "headline": "One compelling sentence capturing the main story",
  "bullets": ["Point 1", "Point 2", "Point 3", "Point 4"],
  "keyPoints": ["Key fact 1", "Key fact 2"],
  "sentiment": {
    "label": "positive" or "negative" or "neutral",
    "score": number between -1 and 1,
    "confidence": number between 0 and 1
  },
  "tags": ["tag1", "tag2", "tag3"],
  "readTime": estimated_read_time_in_seconds
}`
      }]
    });

    let summaryData;
    try {
      const rawText = message.content[0].text.trim();
      summaryData = JSON.parse(rawText);
    } catch {
      return res.status(500).json({ error: 'Failed to parse AI response' });
    }

    // Cache in DB
    await Article.findOneAndUpdate(
      { articleId },
      {
        articleId, title, description, content, url,
        summary: { ...summaryData, generatedAt: new Date() },
        sentiment: summaryData.sentiment,
        tags: summaryData.tags,
      },
      { upsert: true, new: true }
    );

    res.json({
      summary: { ...summaryData, generatedAt: new Date() },
      sentiment: summaryData.sentiment,
      cached: false,
    });
  } catch (err) {
    if (err.status === 429) {
      return res.status(429).json({ error: 'AI service is busy. Please try again shortly.' });
    }
    next(err);
  }
};

// Trending news
const getTrending = async (req, res, next) => {
  try {
    const Article = mongoose.model('Article');
    const trending = await Article.find({ trending: true })
      .sort({ trendingScore: -1, viewCount: -1 })
      .limit(10)
      .select('title description imageUrl url category source publishedAt viewCount trendingScore');

    // Fallback: most viewed in last 24h
    if (trending.length < 5) {
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const popular = await Article.find({ createdAt: { $gte: yesterday } })
        .sort({ viewCount: -1 })
        .limit(10)
        .select('title description imageUrl url category source publishedAt viewCount');
      return res.json({ articles: popular });
    }

    res.json({ articles: trending });
  } catch (err) { next(err); }
};

// Helper: track article views
async function trackArticleViews(articles) {
  const Article = mongoose.model('Article');
  for (const a of articles) {
    await Article.findOneAndUpdate(
      { articleId: a.articleId },
      { $inc: { viewCount: 1 }, $setOnInsert: { ...a, createdAt: new Date() } },
      { upsert: true }
    );
  }
}

module.exports = { register, login, getMe, fetchNews, searchNews, summarizeArticle, getTrending };


// ============================================================
// controllers/userController.js
// ============================================================
const AWS = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const s3Client = new AWS.S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const getProfile = async (req, res) => {
  const User = mongoose.model('User');
  const user = await User.findById(req.user._id).select('-password -resetPasswordToken');
  res.json({ user });
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, preferences } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (preferences) updates.preferences = { ...req.user.preferences, ...preferences };

    const User = mongoose.model('User');
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({ message: 'Profile updated', user });
  } catch (err) { next(err); }
};

const getAvatarUploadUrl = async (req, res, next) => {
  try {
    const { fileType } = req.query;
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(fileType)) {
      return res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are allowed' });
    }

    const key = `avatars/${req.user._id}/${Date.now()}.${fileType.split('/')[1]}`;

    const command = new AWS.PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET,
      Key: key,
      ContentType: fileType,
    });

    const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 300 });
    const avatarUrl = `https://${process.env.AWS_S3_BUCKET}.s3.amazonaws.com/${key}`;

    // Update user avatar URL
    const User = mongoose.model('User');
    await User.findByIdAndUpdate(req.user._id, { avatar: avatarUrl });

    res.json({ uploadUrl, avatarUrl });
  } catch (err) { next(err); }
};

const addBookmark = async (req, res, next) => {
  try {
    const { articleId, title, url, imageUrl, category } = req.body;
    const User = mongoose.model('User');

    const user = await User.findById(req.user._id);
    const alreadySaved = user.bookmarks.some(b => b.articleId === articleId);

    if (alreadySaved) {
      user.bookmarks = user.bookmarks.filter(b => b.articleId !== articleId);
      await user.save();
      return res.json({ message: 'Bookmark removed', bookmarked: false });
    }

    user.bookmarks.unshift({ articleId, title, url, imageUrl, category });
    await user.save();

    // Update bookmark count in Article collection
    const Article = mongoose.model('Article');
    await Article.findOneAndUpdate({ articleId }, { $inc: { bookmarkCount: 1 } });

    res.json({ message: 'Article bookmarked', bookmarked: true });
  } catch (err) { next(err); }
};

const getBookmarks = async (req, res) => {
  const User = mongoose.model('User');
  const user = await User.findById(req.user._id).select('bookmarks');
  res.json({ bookmarks: user.bookmarks });
};

const getHistory = async (req, res) => {
  const User = mongoose.model('User');
  const user = await User.findById(req.user._id).select('history');
  res.json({ history: user.history });
};

const addToHistory = async (req, res, next) => {
  try {
    const { articleId, title, url, category } = req.body;
    const User = mongoose.model('User');
    const user = await User.findById(req.user._id);
    user.addToHistory({ articleId, title, url, category });
    await user.save();
    res.json({ message: 'History updated' });
  } catch (err) { next(err); }
};


// ============================================================
// controllers/adminController.js
// ============================================================
const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, role } = req.query;
    const User = mongoose.model('User');

    const query = {};
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
    if (role) query.role = role;

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password -resetPasswordToken')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit)),
      User.countDocuments(query)
    ]);

    res.json({ users, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

const updateUserRole = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    const User = mongoose.model('User');

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }
    if (userId === req.user._id.toString()) {
      return res.status(400).json({ error: 'Cannot change your own role' });
    }

    const user = await User.findByIdAndUpdate(userId, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({ message: `User role updated to ${role}`, user });
  } catch (err) { next(err); }
};

const toggleUserStatus = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const User = mongoose.model('User');

    if (userId === req.user._id.toString()) {
      return res.status(400).json({ error: 'Cannot deactivate your own account' });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    user.isActive = !user.isActive;
    await user.save();

    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}`, isActive: user.isActive });
  } catch (err) { next(err); }
};

const getAnalytics = async (req, res, next) => {
  try {
    const User = mongoose.model('User');
    const Article = mongoose.model('Article');

    const [
      totalUsers, activeUsers, totalArticles,
      topArticles, categoryStats, recentSignups
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ lastLogin: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }),
      Article.countDocuments(),
      Article.find().sort({ viewCount: -1 }).limit(5).select('title viewCount category'),
      Article.aggregate([{ $group: { _id: '$category', count: { $sum: 1 }, totalViews: { $sum: '$viewCount' } } }]),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email createdAt role'),
    ]);

    res.json({
      overview: { totalUsers, activeUsers, totalArticles },
      topArticles,
      categoryStats,
      recentSignups,
    });
  } catch (err) { next(err); }
};

module.exports = {
  register, login, getMe,
  fetchNews, searchNews, summarizeArticle, getTrending,
  getProfile, updateProfile, getAvatarUploadUrl, addBookmark, getBookmarks, getHistory, addToHistory,
  getUsers, updateUserRole, toggleUserStatus, getAnalytics,
};
