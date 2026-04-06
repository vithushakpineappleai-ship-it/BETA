// Environment Configuration Manager
class EnvironmentConfig {
  constructor() {
    this.isDevelopment = process.env.NODE_ENV === 'development';
    this.isProduction = process.env.NODE_ENV === 'production';
    this.isTest = process.env.NODE_ENV === 'test';
  }

  // Get API base URL based on environment
  getApiBaseUrl() {
    const fallbackApiUrl = 'https://paiwebsitedev.pineappleai.cloud/api';
    return this.isProduction
      ? (process.env.API_BASE_URL_PROD || process.env.API_BASE_URL_DEV || fallbackApiUrl)
      : (process.env.API_BASE_URL_DEV || process.env.API_BASE_URL_PROD || fallbackApiUrl);
  }

  // Get frontend URLs
  getFrontendUrl() {
    const fallbackFrontendUrl = 'https://paiwebsitedev.pineappleai.cloud';
    return this.isProduction
      ? (process.env.FRONTEND_URL_PROD || process.env.FRONTEND_URL_DEV || fallbackFrontendUrl)
      : (process.env.FRONTEND_URL_DEV || process.env.FRONTEND_URL_PROD || fallbackFrontendUrl);
  }

  getAdminUrl() {
    const fallbackAdminUrl = 'https://paiwebsitedev.pineappleai.cloud/admin';
    return this.isProduction
      ? (process.env.ADMIN_URL_PROD || process.env.ADMIN_URL_DEV || fallbackAdminUrl)
      : (process.env.ADMIN_URL_DEV || process.env.ADMIN_URL_PROD || fallbackAdminUrl);
  }

  // Get allowed origins for CORS
  getAllowedOrigins() {
    const fallbackOrigins = 'https://paiwebsitedev.pineappleai.cloud,https://paiwebsitedev.pineappleai.cloud/admin,http://localhost:6017,http://localhost:6023';
    const origins = this.isProduction
      ? (process.env.ALLOWED_ORIGINS_PROD || process.env.ALLOWED_ORIGINS_DEV || fallbackOrigins)
      : (process.env.ALLOWED_ORIGINS_DEV || process.env.ALLOWED_ORIGINS_PROD || fallbackOrigins);
    
    return origins ? origins.split(',') : [];
  }

  // Get MongoDB configuration
  getMongoConfig() {
    return {
      uri: process.env.MONGO_URI,
      dbName: process.env.MONGO_DB_NAME || 'pineappleai_db',
      options: process.env.MONGO_OPTIONS || 'retryWrites=true&w=majority'
    };
  }

  // Get rate limiting configuration
  getRateLimitConfig() {
    return {
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW) || 900000,
      max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
      authMax: parseInt(process.env.AUTH_RATE_LIMIT_MAX) || 5
    };
  }

  // Get logging configuration
  getLogConfig() {
    return {
      level: process.env.LOG_LEVEL || 'info',
      file: process.env.LOG_FILE || 'logs/app.log'
    };
  }

  // Get security settings
  getSecurityConfig() {
    return {
      helmetEnabled: process.env.HELMET_ENABLED === 'true',
      corsEnabled: process.env.CORS_ENABLED === 'true'
    };
  }

  // Validate critical environment variables
  validate() {
    const required = [
      'NODE_ENV',
      'PORT',
      'MONGO_URI',
      'JWT_SECRET'
    ];

    const missing = required.filter(key => !process.env[key]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }

    // Validate JWT secret
    if (process.env.JWT_SECRET.length < 32) {
      throw new Error('JWT_SECRET must be at least 32 characters long');
    }

    // Validate MongoDB URI
    if (!process.env.MONGO_URI.startsWith('mongodb')) {
      throw new Error('Invalid MONGO_URI format');
    }

    console.log(`Environment validated: ${process.env.NODE_ENV}`);
    console.log(`API Base URL: ${this.getApiBaseUrl()}`);
    console.log(`Frontend URL: ${this.getFrontendUrl()}`);
    console.log(`Admin URL: ${this.getAdminUrl()}`);
  }
}

module.exports = new EnvironmentConfig();


