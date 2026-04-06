const User = require('../models/User');
const adminAuthService = require('../services/adminAuthService');
const { validateLogin, validateRegister } = require('../middlewares/validation');
// Removed tokenManager since we're using the unified admin service

// Removed regular user registration - only admin authentication is supported now
// const registerUser = [...];

// Updated to use admin authentication service
const loginUser = [
  validateLogin,
  async (req, res) => {
    try {
      const { email, password } = req.body;

      // Use admin authentication service instead
      const result = await adminAuthService.authenticate(email, password);
      
      if (result.success) {
        const token = adminAuthService.createToken(result.user);
        
        res.json({
          _id: result.user.id,
          username: result.user.username,
          email: result.user.email,
          role: result.user.role,
          type: result.user.type,
          token: token
        });
      } else {
        res.status(401).json({ message: result.message || 'Invalid credentials' });
      }
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
];

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logoutUser = async (req, res) => {
  try {
    // In JWT system, client-side token removal is sufficient
    // Server-side session management is not needed
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Logout failed' });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    // Return admin user profile
    res.json({
      _id: req.user.id,
      username: req.user.username,
      email: req.user.email,
      role: req.user.role,
      type: req.user.type
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    // For admin users, we might want to restrict what can be updated
    // This is a simplified implementation
    res.json({
      message: 'Profile update functionality is restricted for admin users',
      _id: req.user.id,
      username: req.user.username,
      email: req.user.email,
      role: req.user.role,
      type: req.user.type
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  // registerUser, // Removed as regular user registration is disabled
  loginUser,
  logoutUser,
  getUserProfile,
  updateUserProfile
};