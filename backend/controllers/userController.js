// backend/controllers/userController.js
const User = require('../models/User');
const Article = require('../models/Article');

const getProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.json({ user });
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, preferences } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (preferences) updates.preferences = { ...req.user.preferences.toObject(), ...preferences };

    const user = await User.findByIdAndUpdate(
      req.user._id, { $set: updates }, { new: true, runValidators: true }
    ).select('-password');
    res.json({ message: 'Profile updated', user });
  } catch (err) { next(err); }
};

const getAvatarUploadUrl = async (req, res, next) => {
  try {
    // AWS S3 Pre-signed URL generation
    // Requires: npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
    const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
    const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

    const { fileType } = req.query;
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(fileType)) return res.status(400).json({ error: 'Only JPEG, PNG, WebP allowed' });

    const s3 = new S3Client({ region: process.env.AWS_REGION });
    const key = `avatars/${req.user._id}/${Date.now()}.${fileType.split('/')[1]}`;
    const command = new PutObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key, ContentType: fileType });
    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
    const avatarUrl = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

    await User.findByIdAndUpdate(req.user._id, { avatar: avatarUrl });
    res.json({ uploadUrl, avatarUrl });
  } catch (err) { next(err); }
};

const addBookmark = async (req, res, next) => {
  try {
    const { articleId, title, url, imageUrl, category } = req.body;
    const user = await User.findById(req.user._id);
    const alreadySaved = user.bookmarks.some(b => b.articleId === articleId);

    if (alreadySaved) {
      user.bookmarks = user.bookmarks.filter(b => b.articleId !== articleId);
      await user.save();
      return res.json({ message: 'Bookmark removed', bookmarked: false });
    }

    user.bookmarks.unshift({ articleId, title, url, imageUrl, category });
    await user.save();
    await Article.findOneAndUpdate({ articleId }, { $inc: { bookmarkCount: 1 } });
    res.json({ message: 'Bookmarked', bookmarked: true });
  } catch (err) { next(err); }
};

const getBookmarks = async (req, res) => {
  const user = await User.findById(req.user._id).select('bookmarks');
  res.json({ bookmarks: user.bookmarks });
};

const getHistory = async (req, res) => {
  const user = await User.findById(req.user._id).select('history');
  res.json({ history: user.history });
};

const addToHistory = async (req, res, next) => {
  try {
    const { articleId, title, url, category } = req.body;
    const user = await User.findById(req.user._id);
    user.addToHistory({ articleId, title, url, category });
    await user.save();
    res.json({ message: 'History updated' });
  } catch (err) { next(err); }
};

module.exports = { getProfile, updateProfile, getAvatarUploadUrl, addBookmark, getBookmarks, getHistory, addToHistory };
