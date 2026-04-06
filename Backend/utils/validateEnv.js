const envConfig = require('../config/environment');

const validateEnv = () => {
  try {
    envConfig.validate();
    console.log('Environment variables validated successfully');
  } catch (error) {
    console.error('Environment validation failed:', error.message);
    process.exit(1);
  }
};

module.exports = validateEnv;