const rateLimit = require('express-rate-limit');

const isDevelopment = process.env.NODE_ENV === 'development';
const rateLimitWindow = parseInt(process.env.RATE_LIMIT_WINDOW, 10) || 15 * 60 * 1000;
const rateLimitMax = parseInt(process.env.RATE_LIMIT_MAX, 10) || 100;
const authRateLimitMax = parseInt(process.env.AUTH_RATE_LIMIT_MAX, 10) || 5;

// General API rate limiter
const generalLimiter = rateLimit({
  windowMs: rateLimitWindow,
  max: rateLimitMax,
  message: {
    error: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Local development tends to trigger many rapid requests from hot-reload/strict-mode effects.
  skip: () => isDevelopment,
});

// Authentication rate limiter
const authLimiter = rateLimit({
  windowMs: rateLimitWindow,
  max: authRateLimitMax,
  message: {
    error: 'Too many authentication attempts, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful logins
  skip: () => isDevelopment,
});

module.exports = {
  generalLimiter,
  authLimiter
};
