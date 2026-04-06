const jwt = require('jsonwebtoken');
const User = require('../models/User');
const adminAuthService = require('../services/adminAuthService');

// Unified admin protection middleware for all admin routes
const adminProtect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Validate admin session using unified service
      const result = adminAuthService.validateSession(token);
      
      if (!result.valid) {
        return res.status(401).json({ 
          success: false,
          message: result.message || 'Not authorized, admin token invalid' 
        });
      }
      
      // Attach admin user to request
      req.user = result.user;
      next();
    } catch (error) {
      console.error('Admin auth error:', error.message);
      res.status(401).json({ 
        success: false,
        message: 'Not authorized, admin token failed' 
      });
    }
  } else {
    res.status(401).json({ 
      success: false,
      message: 'Not authorized, no admin token provided' 
    });
  }
};

// Admin role check middleware (to be used after adminProtect)
const adminRole = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ 
      success: false,
      message: 'Not authorized as an admin' 
    });
  }
};

module.exports = { adminProtect, adminRole };