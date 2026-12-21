const jwt = require('jsonwebtoken');

// Requires a valid "Authorization: Bearer <token>" header
module.exports = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Please log in first' });
  try {
    const { id, username } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id, username };
    next();
  } catch {
    res.status(401).json({ message: 'Session expired, please log in again' });
  }
};
