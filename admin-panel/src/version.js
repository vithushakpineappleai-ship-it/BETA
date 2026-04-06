// Manual version tracking - Update this before each deployment/commit
export const APP_VERSION = 'v2026.02.25.0705';
export const BUILD_DATE = new Date().toISOString();
export const DEPLOYMENT_INFO = {
  version: APP_VERSION,
  buildDate: BUILD_DATE,
  environment: process.env.NODE_ENV || 'development',
  apiOrigin: process.env.REACT_APP_API_ORIGIN || 'https://paiwebsitedev.pineappleai.cloud',
  lastUpdated: '2026-02-25'
};

// For debugging in console
console.log('Admin Panel Version:', DEPLOYMENT_INFO);









