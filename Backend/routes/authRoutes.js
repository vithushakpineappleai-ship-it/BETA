const express = require('express');
const { loginUser, logoutUser, getUserProfile, updateUserProfile } = require('../controllers/AuthController');
const { adminProtect } = require('../middlewares/authMiddleware');
const { authLimiter } = require('../middlewares/rateLimiter');

const router = express.Router();

// Removed regular user registration - only admin authentication is supported now
// Removed regular user login - use /api/admin/login instead
// router.route('/login').post(authLimiter, loginUser);
router.route('/logout').post(adminProtect, logoutUser);
router.route('/profile').get(adminProtect, getUserProfile).put(adminProtect, updateUserProfile);

module.exports = router;