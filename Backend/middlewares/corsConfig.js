const cors = require('cors');
const envConfig = require('../config/environment');

// CORS configuration based on environment
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // Get allowed origins from environment config
    const allowedOrigins = envConfig.getAllowedOrigins();
    
    // Always allow localhost for development (including any port)
    if (origin && (origin.startsWith('http://localhost:') || origin.startsWith('https://localhost:') || origin === 'http://localhost' || origin === 'http://127.0.0.1' || origin.startsWith('http://127.0.0.1:'))) {
      return callback(null, true);
    }
    
    if (origin && allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn(`CORS warning: Origin ${origin} not in allowed list, but allowing for development`);
      callback(null, true); // Be more permissive in development
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
};

// Strict production CORS
const productionCorsOptions = {
  origin: envConfig.getAllowedOrigins(),
  credentials: true,
  optionsSuccessStatus: 200
};

// Select configuration based on environment
const selectedConfig = envConfig.isProduction ? productionCorsOptions : corsOptions;

// Apply CORS only if enabled
module.exports = envConfig.getSecurityConfig().corsEnabled ? cors(selectedConfig) : (req, res, next) => next();