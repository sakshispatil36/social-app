const router = require('express').Router();
const auth = require('../middleware/auth');
const Post = require('../models/Post');

// GET /api/posts?page=1&limit=5  -> public feed, newest first, paginated
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 5, 20);
    // Fetch one extra document to know whether another page exists (avoids a count query)
    const docs = await Post.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit + 1)
      .lean();
    res.json({ posts: docs.slice(0, limit), hasMore: docs.length > limit, page });
  } catch (err) {
    next(err);
  }
});

// POST /api/posts  -> text, image, or both (at least one required)
router.post('/', auth, async (req, res, next) => {
  try {
    const text = (req.body.text || '').trim();
    const image = req.body.image || '';
    if (!text && !image) return res.status(400).json({ message: 'Write something or add an image' });
    if (image && !/^data:image\/(png|jpe?g|webp|gif);base64,/.test(image))
      return res.status(400).json({ message: 'Unsupported image format' });

    const post = await Post.create({ user: req.user.id, username: req.user.username, text, image });
    res.status(201).json(post);
  } catch (err) {
    next(err);
  }
});

// POST /api/posts/:id/like  -> toggles like for the logged in user
router.post('/:id/like', auth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    const i = post.likes.findIndex((l) => String(l.user) === req.user.id);
    if (i >= 0) post.likes.splice(i, 1);
    else post.likes.push({ user: req.user.id, username: req.user.username });
    await post.save();
    res.json(post);
  } catch (err) {
    next(err);
  }
});

// POST /api/posts/:id/comments
router.post('/:id/comments', auth, async (req, res, next) => {
  try {
    const text = (req.body.text || '').trim();
    if (!text) return res.status(400).json({ message: 'Comment cannot be empty' });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    post.comments.push({ user: req.user.id, username: req.user.username, text });
    await post.save();
    res.status(201).json(post);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
