const jwt = require('jsonwebtoken');
const userService = require('../services/userService');

const authMiddleware = {
  async authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication token required' });
    }

    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await userService.getUserById(decoded.id);
      
      if (!user || user.status !== 'Active') {
        return res.status(403).json({ error: 'User account is inactive or does not exist' });
      }

      req.user = user;
      next();
    } catch (error) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  },

  authorize(roles = []) {
    const allowedRoles = Array.isArray(roles) ? roles : [roles];
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({ success: false, error: 'User not authenticated' });
      }

      if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ 
          success: false, 
          error: `Access denied. Required roles: ${allowedRoles.join(', ')}` 
        });
      }

      next();
    };
  }
};

module.exports = authMiddleware;