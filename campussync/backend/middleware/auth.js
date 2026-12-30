const jwt = require('jsonwebtoken');

// Token check: sirf logged-in users aage ja sakte hain
function requireLogin(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    res.status(401).json({ error: 'Please login again' });
  }
}

// Role check: jaise sirf admin ya sirf student
function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) return res.status(403).json({ error: 'Not allowed' });
    next();
  };
}

module.exports = { requireLogin, requireRole };
