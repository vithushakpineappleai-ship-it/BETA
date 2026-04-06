const express = require('express');
const adminAuthService = require('../services/adminAuthService');
const { auditLogger } = require('../utils/auditLogger');

const router = express.Router();

// Initialize default admin
adminAuthService.initializeDefaultAdmin();

// @desc    Admin login
// @route   POST /api/admin/login
// @access  Public
router.post('/login', 
  auditLogger('ADMIN_LOGIN_ATTEMPT', 'admin-auth'),
  async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ 
          success: false, 
          message: 'Email and password required' 
        });
      }

      const result = await adminAuthService.authenticate(email, password);
      
      if (result.success) {
        const token = adminAuthService.createToken(result.user);
        
        // Log successful login
        auditLogger('ADMIN_LOGIN_SUCCESS', 'admin-auth')({}, res, () => {});
        
        res.json({
          success: true,
          token,
          user: {
            id: result.user.id,
            email: result.user.email,
            username: result.user.username,
            role: result.user.role,
            type: result.user.type
          }
        });
      } else {
        res.status(401).json({
          success: false,
          message: result.message
        });
      }
    } catch (error) {
      console.error('Admin login error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

// @desc    Admin logout
// @route   POST /api/admin/logout
// @access  Private
router.post('/logout',
  auditLogger('ADMIN_LOGOUT', 'admin-auth'),
  (req, res) => {
    // Client-side token removal is sufficient for JWT
    res.json({ 
      success: true, 
      message: 'Logged out successfully' 
    });
  }
);

// @desc    Validate admin session
// @route   GET /api/admin/validate
// @access  Private
router.get('/validate',
  auditLogger('ADMIN_SESSION_VALIDATE', 'admin-auth'),
  (req, res) => {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      
      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'No token provided'
        });
      }

      const result = adminAuthService.validateSession(token);
      
      if (result.valid) {
        res.json({
          success: true,
          user: result.user
        });
      } else {
        res.status(401).json({
          success: false,
          message: 'Invalid or expired session'
        });
      }
    } catch (error) {
      console.error('Session validation error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

module.exports = router;