// ============================================================
// models/User.js — User Schema
// ============================================================
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false, // Never return password in queries
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  avatar: {
    type: String,
    default: '', // S3 URL
  },
  preferences: {
    categories: {
      type: [String],
      enum: ['technology', 'business', 'health', 'science', 'sports', 'entertainment', 'politics', 'world'],
      default: ['technology', 'business'],
    },
    language: { type: String, default: 'en' },
    emailNotifications: { type: Boolean, default: true },
    darkMode: { type: Boolean, default: false },
  },
  bookmarks: [{
    articleId: String,
    title: String,
    url: String,
    imageUrl: String,
    category: String,
    savedAt: { type: Date, default: Date.now },
  }],
  history: [{
    articleId: String,
    title: String,
    url: String,
    category: String,
    viewedAt: { type: Date, default: Date.now },
  }],
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date, default: Date.now },
  emailVerified: { type: Boolean, default: false },
  resetPasswordToken: String,
  resetPasswordExpires: Date,
}, {
  timestamps: true,
});

// ── Hash password before saving ──────────────────────────────
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// ── Compare password method ──────────────────────────────────
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ── Keep only last 50 history items ─────────────────────────
userSchema.methods.addToHistory = function(article) {
  this.history = this.history.filter(h => h.articleId !== article.articleId);
  this.history.unshift(article);
  if (this.history.length > 50) this.history = this.history.slice(0, 50);
};

module.exports = mongoose.model('User', userSchema);


// ============================================================
// models/Article.js — Cached Article + Summary Schema
// ============================================================
const articleSchema = new mongoose.Schema({
  articleId: { type: String, required: true, unique: true }, // MD5 of URL
  title: { type: String, required: true },
  description: String,
  content: String,
  url: { type: String, required: true },
  imageUrl: String,
  source: {
    name: String,
    domain: String,
  },
  author: String,
  category: {
    type: String,
    enum: ['technology', 'business', 'health', 'science', 'sports', 'entertainment', 'politics', 'world', 'general'],
    default: 'general',
  },
  publishedAt: Date,
  // AI-generated content
  summary: {
    bullets: [String],       // 4-5 bullet point summary
    headline: String,         // One-line AI headline
    keyPoints: [String],
    readTime: Number,         // Estimated read time in seconds
    generatedAt: Date,
  },
  sentiment: {
    label: { type: String, enum: ['positive', 'negative', 'neutral'] },
    score: Number,            // -1 to 1
    confidence: Number,       // 0 to 1
  },
  tags: [String],
  viewCount: { type: Number, default: 0 },
  bookmarkCount: { type: Number, default: 0 },
  trending: { type: Boolean, default: false },
  trendingScore: { type: Number, default: 0 },
}, {
  timestamps: true,
});

// Full-text search index
articleSchema.index({ title: 'text', description: 'text', content: 'text' });
articleSchema.index({ category: 1, publishedAt: -1 });
articleSchema.index({ trendingScore: -1 });

const Article = mongoose.model('Article', articleSchema);


// ============================================================
// models/Analytics.js — Usage Analytics Schema
// ============================================================
const analyticsSchema = new mongoose.Schema({
  date: { type: Date, required: true, unique: true },
  totalUsers: { type: Number, default: 0 },
  activeUsers: { type: Number, default: 0 },
  newSignups: { type: Number, default: 0 },
  totalSearches: { type: Number, default: 0 },
  summariesGenerated: { type: Number, default: 0 },
  articlesViewed: { type: Number, default: 0 },
  categoryBreakdown: {
    technology: { type: Number, default: 0 },
    business: { type: Number, default: 0 },
    health: { type: Number, default: 0 },
    science: { type: Number, default: 0 },
    sports: { type: Number, default: 0 },
    entertainment: { type: Number, default: 0 },
    politics: { type: Number, default: 0 },
    world: { type: Number, default: 0 },
  },
  topArticles: [{
    articleId: String,
    title: String,
    views: Number,
  }],
}, {
  timestamps: true,
});

const Analytics = mongoose.model('Analytics', analyticsSchema);

module.exports = { User: mongoose.model('User', userSchema), Article, Analytics };
