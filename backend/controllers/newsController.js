// backend/controllers/newsController.js
const axios = require('axios');
const Anthropic = require('@anthropic-ai/sdk');
const md5 = require('md5');
const Article = require('../models/Article');

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const fetchNews = async (req, res, next) => {
  try {
    const { category = 'general', page = 1, pageSize = 12, country = 'us' } = req.query;

    const response = await axios.get('https://newsapi.org/v2/top-headlines', {
      params: { category, page, pageSize, country, apiKey: process.env.NEWSAPI_KEY },
      timeout: 8000
    });

    const articles = response.data.articles
      .filter(a => a.title && a.url && a.title !== '[Removed]')
      .map(a => {
        let domain = '';
        try { domain = new URL(a.url).hostname; } catch {}
        return {
          articleId: md5(a.url),
          title: a.title,
          description: a.description,
          url: a.url,
          imageUrl: a.urlToImage,
          source: { name: a.source?.name, domain },
          author: a.author,
          publishedAt: a.publishedAt,
          category
        };
      });

    // Cache articles in background (don't await)
    articles.forEach(a => {
      Article.findOneAndUpdate(
        { articleId: a.articleId },
        { $setOnInsert: a, $inc: { viewCount: 1 } },
        { upsert: true }
      ).catch(() => {});
    });

    res.json({ articles, totalResults: response.data.totalResults, page: parseInt(page), pageSize: parseInt(pageSize) });
  } catch (err) {
    if (err.response?.status === 429) return res.status(429).json({ error: 'News API rate limit reached.' });
    next(err);
  }
};

const searchNews = async (req, res, next) => {
  try {
    const { q, page = 1, pageSize = 10 } = req.query;
    if (!q || q.trim().length < 2) return res.status(400).json({ error: 'Search query too short' });

    const response = await axios.get('https://newsapi.org/v2/everything', {
      params: { q: q.trim(), page, pageSize, sortBy: 'relevancy', language: 'en', apiKey: process.env.NEWSAPI_KEY },
      timeout: 8000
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
        publishedAt: a.publishedAt
      }));

    res.json({ articles, totalResults: response.data.totalResults, query: q });
  } catch (err) { next(err); }
};

const summarizeArticle = async (req, res, next) => {
  try {
    const { title, description, content, url, articleId } = req.body;
    if (!title) return res.status(400).json({ error: 'Article title required' });

    // Check cache first
    const cached = await Article.findOne({ articleId, 'summary.bullets.0': { $exists: true } });
    if (cached) return res.json({ summary: cached.summary, sentiment: cached.sentiment, cached: true });

    const articleText = [title, description, content].filter(Boolean).join('\n\n').substring(0, 3000);

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: `Analyze this news article and respond ONLY with a valid JSON object (no markdown, no backticks):

Article:
${articleText}

Return this exact JSON:
{
  "headline": "One engaging sentence capturing the main story",
  "bullets": ["Key point 1", "Key point 2", "Key point 3", "Key point 4"],
  "keyPoints": ["Critical fact 1", "Critical fact 2"],
  "sentiment": {
    "label": "positive",
    "score": 0.3,
    "confidence": 0.85
  },
  "tags": ["tag1", "tag2", "tag3"],
  "readTime": 45
}

sentiment.label must be exactly: "positive", "negative", or "neutral"
sentiment.score must be between -1 and 1
sentiment.confidence must be between 0 and 1`
      }]
    });

    let summaryData;
    try {
      summaryData = JSON.parse(message.content[0].text.trim());
    } catch {
      return res.status(500).json({ error: 'Failed to parse AI response. Please try again.' });
    }

    // Cache result
    await Article.findOneAndUpdate(
      { articleId },
      {
        articleId, title, description, url,
        summary: { ...summaryData, generatedAt: new Date() },
        sentiment: summaryData.sentiment,
        tags: summaryData.tags
      },
      { upsert: true, new: true }
    );

    res.json({ summary: { ...summaryData, generatedAt: new Date() }, sentiment: summaryData.sentiment, cached: false });
  } catch (err) {
    if (err.status === 429 || err.message?.includes('rate')) {
      return res.status(429).json({ error: 'AI service busy. Please wait a moment.' });
    }
    next(err);
  }
};

const getTrending = async (req, res, next) => {
  try {
    const trending = await Article.find()
      .sort({ viewCount: -1, createdAt: -1 })
      .limit(10)
      .select('title description imageUrl url category source publishedAt viewCount');
    res.json({ articles: trending });
  } catch (err) { next(err); }
};

module.exports = { fetchNews, searchNews, summarizeArticle, getTrending };
