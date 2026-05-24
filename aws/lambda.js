// ============================================================
// aws/emailNotification.js — Lambda: Email Notifications
// ============================================================
const nodemailer = require('nodemailer');

exports.handler = async (event) => {
  const { email, name, type, articles } = JSON.parse(event.body || '{}');

  const transporter = nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const emailTemplates = {
    daily_digest: {
      subject: `☁️ Your CloudBrief Daily Digest — ${new Date().toLocaleDateString()}`,
      html: `
        <div style="font-family: 'Helvetica Neue', sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0f; color: #e8e8f0; border-radius: 12px; overflow: hidden;">
          <div style="background: linear-gradient(135deg, #1a1a2e, #16213e); padding: 40px 32px; text-align: center;">
            <h1 style="color: #64b5f6; font-size: 28px; margin: 0;">☁️ CloudBrief</h1>
            <p style="color: #90caf9; margin: 8px 0 0;">Good morning, ${name}! Here's your daily news digest.</p>
          </div>
          <div style="padding: 32px;">
            ${articles.map((a, i) => `
              <div style="border-left: 3px solid #64b5f6; padding: 16px; margin-bottom: 20px; background: rgba(100,181,246,0.05); border-radius: 0 8px 8px 0;">
                <span style="color: #64b5f6; font-size: 12px; font-weight: 600; text-transform: uppercase;">${a.category || 'News'}</span>
                <h3 style="color: #e8e8f0; margin: 8px 0; font-size: 16px;">${a.title}</h3>
                <p style="color: #9e9ec0; font-size: 14px; margin: 0 0 12px;">${a.summary || a.description || ''}</p>
                <a href="${a.url}" style="color: #64b5f6; font-size: 13px; text-decoration: none;">Read full article →</a>
              </div>
            `).join('')}
          </div>
          <div style="background: rgba(100,181,246,0.05); padding: 20px 32px; text-align: center; color: #9e9ec0; font-size: 12px;">
            <p>You're receiving this because you enabled daily digests in CloudBrief.</p>
            <p><a href="${process.env.FRONTEND_URL}/settings" style="color: #64b5f6;">Manage preferences</a> | <a href="${process.env.FRONTEND_URL}/unsubscribe" style="color: #64b5f6;">Unsubscribe</a></p>
          </div>
        </div>
      `
    },
    welcome: {
      subject: '🎉 Welcome to CloudBrief — Your AI News Companion',
      html: `
        <div style="font-family: 'Helvetica Neue', sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0f; color: #e8e8f0; border-radius: 12px; overflow: hidden;">
          <div style="background: linear-gradient(135deg, #1a1a2e, #16213e); padding: 40px 32px; text-align: center;">
            <h1 style="color: #64b5f6; font-size: 36px; margin: 0;">☁️</h1>
            <h2 style="color: #e8e8f0; margin: 12px 0 0;">Welcome to CloudBrief</h2>
          </div>
          <div style="padding: 32px;">
            <p style="color: #c0c0d8; font-size: 16px;">Hi ${name},</p>
            <p style="color: #9e9ec0;">You're now set up to receive AI-powered news summaries, trending stories, and personalized recommendations.</p>
            <a href="${process.env.FRONTEND_URL}" style="display: inline-block; background: #64b5f6; color: #0a0a0f; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; margin-top: 16px;">Explore CloudBrief →</a>
          </div>
        </div>
      `
    }
  };

  const template = emailTemplates[type] || emailTemplates.daily_digest;

  try {
    await transporter.sendMail({
      from: `"CloudBrief" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: template.subject,
      html: template.html,
    });

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true, message: 'Email sent successfully' }),
    };
  } catch (err) {
    console.error('Email send error:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ success: false, error: err.message }),
    };
  }
};


// ============================================================
// aws/sentimentAnalysis.js — Lambda: Sentiment Analysis
// ============================================================
exports.handler = async (event) => {
  const Anthropic = require('@anthropic-ai/sdk');
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const { text, articleId } = JSON.parse(event.body || '{}');

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 256,
      messages: [{
        role: 'user',
        content: `Analyze the sentiment of this news text. Respond ONLY with JSON:
{"label": "positive" or "negative" or "neutral", "score": number from -1 to 1, "confidence": number 0-1, "emotions": ["emotion1", "emotion2"]}

Text: ${text.substring(0, 1000)}`
      }]
    });

    const result = JSON.parse(response.content[0].text);
    return {
      statusCode: 200,
      body: JSON.stringify({ articleId, sentiment: result }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
};


// ============================================================
// aws/translateSummary.js — Lambda: Multi-language Translation
// ============================================================
exports.handler = async (event) => {
  const Anthropic = require('@anthropic-ai/sdk');
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const { text, targetLanguage, articleId } = JSON.parse(event.body || '{}');

  const languageMap = {
    'es': 'Spanish', 'fr': 'French', 'de': 'German', 'hi': 'Hindi',
    'ar': 'Arabic', 'zh': 'Chinese (Simplified)', 'ja': 'Japanese',
    'pt': 'Portuguese', 'ru': 'Russian', 'ko': 'Korean'
  };

  const langName = languageMap[targetLanguage] || targetLanguage;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: `Translate the following news summary to ${langName}. Maintain the bullet point format. Return ONLY the translated text, nothing else:\n\n${text}`
      }]
    });

    return {
      statusCode: 200,
      body: JSON.stringify({
        articleId,
        targetLanguage,
        translatedText: response.content[0].text,
        originalText: text,
      }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
