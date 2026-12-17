const jwt = require('jsonwebtoken');

// Reads the token from the "Authorization: Bearer <token>" header
function requireAuth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, role }
    next();
  } catch (err) {
    res.status(401).json({ error: 'Please log in to continue.' });
  }
}

function requireDoctor(req, res, next) {
  if (req.user.role !== 'doctor') {
    return res.status(403).json({ error: 'Only doctors can access this.' });
  }
  next();
}

module.exports = { requireAuth, requireDoctor };
