const jwt = require('jsonwebtoken');
const appEvents = require('../events/appEvents');
const { extractToken } = require('../utils/tokenExtractor');

/**
 * Verifies the JWT from Bearer Authorization header or cookie ("token").
 * Responds with 403 {"message":"No token provided"} when missing,
 * and 401 when the token is invalid or expired.
 */
function authenticateToken(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    return res.status(403).json({ message: 'No token provided' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: 'Server authentication is not configured' });
  }

  try {
    const decoded = jwt.verify(token, secret);
    req.user = {
      id: decoded.id,
      username: decoded.username,
      email: decoded.email,
      role: decoded.role,
    };
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

/**
 * Role-Based Access Control (RBAC) middleware factory.
 * Allows the request through only if req.user.role is in allowedRoles.
 * @param {...string} allowedRoles
 */
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(403).json({ message: 'No token provided' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      appEvents.emit('auth:forbidden', {
        userId: req.user.id,
        role: req.user.role,
        path: req.originalUrl,
        reason: `Requires role [${allowedRoles.join(', ')}]`,
      });
      return res.status(403).json({ message: 'Access denied: insufficient permissions' });
    }

    return next();
  };
}

module.exports = {
  authenticateToken,
  authorizeRoles,
};
