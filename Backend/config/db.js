const mongoose = require('mongoose');
const envConfig = require('./environment');
require('dotenv').config();

const connectDB = async () => {
  try {
    const mongoConfig = envConfig.getMongoConfig();
    
    // Build connection string with database name and options
    const connectionString = `${mongoConfig.uri}${mongoConfig.dbName}?${mongoConfig.options}`;
    
    const conn = await mongoose.connect(connectionString, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database: ${mongoConfig.dbName}`);
    
    // Log connection status
    mongoose.connection.on('error', err => {
      console.error('MongoDB connection error:', err);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected');
    });
    
  } catch (error) {
    console.error(`Database connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;