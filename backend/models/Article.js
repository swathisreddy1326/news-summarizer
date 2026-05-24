// backend/models/Article.js
const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
  articleId: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: String,
  content: String,
  url: { type: String, required: true },
  imageUrl: String,
  source: { name: String, domain: String },
  author: String,
  category: {
    type: String,
    enum: ['technology','business','health','science','sports','entertainment','politics','world','general'],
    default: 'general'
  },
  publishedAt: Date,
  summary: {
    bullets: [String],
    headline: String,
    keyPoints: [String],
    readTime: Number,
    generatedAt: Date
  },
  sentiment: {
    label: { type: String, enum: ['positive','negative','neutral'] },
    score: Number,
    confidence: Number
  },
  tags: [String],
  viewCount: { type: Number, default: 0 },
  bookmarkCount: { type: Number, default: 0 },
  trending: { type: Boolean, default: false },
  trendingScore: { type: Number, default: 0 }
}, { timestamps: true });

articleSchema.index({ title: 'text', description: 'text' });
articleSchema.index({ category: 1, publishedAt: -1 });
articleSchema.index({ trendingScore: -1 });

module.exports = mongoose.model('Article', articleSchema);
