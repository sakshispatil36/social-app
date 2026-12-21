const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const sign = (user) => {
  const token = jwt.sign({ id: user._id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' });
  return { token, user: { id: user._id, username: user.username, email: user.email } };
};

// POST /api/auth/signup
router.post('/signup', async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) return res.status(400).json({ message: 'All fields are required' });
    if (username.trim().length < 3) return res.status(400).json({ message: 'Username needs at least 3 characters' });
    if (password.length < 6) return res.status(400).json({ message: 'Password needs at least 6 characters' });

    const exists = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username: username.trim() }] });
    if (exists) return res.status(409).json({ message: 'Email or username is already taken' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, password: hashed });
    res.status(201).json(sign(user));
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: 'Incorrect email or password' });
    res.json(sign(user));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
