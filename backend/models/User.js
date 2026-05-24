// backend/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String, required: [true, 'Name is required'],
    trim: true, minlength: 2, maxlength: 50
  },
  email: {
    type: String, required: [true, 'Email is required'],
    unique: true, lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  password: {
    type: String, required: [true, 'Password is required'],
    minlength: 6, select: false
  },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  avatar: { type: String, default: '' },
  preferences: {
    categories: {
      type: [String],
      enum: ['technology','business','health','science','sports','entertainment','politics','world'],
      default: ['technology', 'business']
    },
    language: { type: String, default: 'en' },
    emailNotifications: { type: Boolean, default: true },
    darkMode: { type: Boolean, default: false }
  },
  bookmarks: [{
    articleId: String, title: String, url: String,
    imageUrl: String, category: String,
    savedAt: { type: Date, default: Date.now }
  }],
  history: [{
    articleId: String, title: String, url: String,
    category: String, viewedAt: { type: Date, default: Date.now }
  }],
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date, default: Date.now }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.addToHistory = function(article) {
  this.history = this.history.filter(h => h.articleId !== article.articleId);
  this.history.unshift(article);
  if (this.history.length > 50) this.history = this.history.slice(0, 50);
};

module.exports = mongoose.model('User', userSchema);
