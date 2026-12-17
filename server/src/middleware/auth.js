const jwt = require('jsonwebtoken');

// Checks the "Authorization: Bearer <token>" header and sets req.user
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '');

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id };
    next();
  } catch (err) {
    res.status(401).json({ error: 'Please log in to continue.' });
  }
}

module.exports = { requireAuth };
