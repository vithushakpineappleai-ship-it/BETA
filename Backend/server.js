require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const connectDB = require('./config/db');
const validateEnv = require('./utils/validateEnv');
const corsConfig = require('./middlewares/corsConfig');
const { generalLimiter } = require('./middlewares/rateLimiter');

const app = express();

// Trust proxy for rate limiting
app.set('trust proxy', 1);

// Validate environment variables
validateEnv();

// Connect to database
connectDB();

// Serve static files from uploads directory with CORS headers (before global middleware)
const uploadCorsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // Get allowed origins from environment config
    const envConfig = require('./config/environment');
    const allowedOrigins = envConfig.getAllowedOrigins();
    
    // Always allow localhost for development (including any port)
    if (origin && (origin.startsWith('http://localhost:') || origin.startsWith('https://localhost:') || origin === 'http://localhost' || origin === 'http://127.0.0.1' || origin.startsWith('http://127.0.0.1:'))) {
      return callback(null, true);
    }
    
    if (origin && allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      // In development, allow all origins for uploads
      const isDev = process.env.NODE_ENV === 'development';
      if (isDev) {
        callback(null, true);
      } else {
        callback(null, false); // Deny in production
      }
    }
  },
  credentials: true,
  methods: ['GET', 'HEAD', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

// Enhanced static file serving with proper MIME types
const mimeTypes = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.jfif': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf'
};

app.use(
  '/uploads',
  cors(uploadCorsOptions),
  express.static('uploads', {
    setHeaders: (res, filePath) => {
      // Set proper content-type based on file extension
      const ext = require('path').extname(filePath).toLowerCase();
      if (mimeTypes[ext]) {
        res.setHeader('Content-Type', mimeTypes[ext]);
      }
      // Allow cross-origin images to be displayed in the frontend
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      // Add cache control
      res.setHeader('Cache-Control', 'public, max-age=31536000');
    }
  })
);

// Security middleware
app.use(helmet({
  // Allow loading images/files across localhost origins in development
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
app.use(corsConfig); // Re-enabled CORS for all API routes
app.use(generalLimiter);
app.use(express.json({ extended: false }));

// Define Routes
app.use('/api/auth', require('./routes/authRoutes')); // Admin authentication only
app.use('/api/admin', require('./routes/adminAuthRoutes'));

app.use('/api/about', require('./routes/aboutRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/industries', require('./routes/industryRoutes'));
app.use('/api/tech-stack', require('./routes/techStackRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/client-reviews', require('./routes/clientReviewRoutes'));
app.use('/api/company-projects', require('./routes/companyProjectRoutes'));
app.use('/api/client-projects', require('./routes/clientProjectRoutes'));
app.use('/api/team', require('./routes/teamRoutes'));
app.use('/api/contacts', require('./routes/contactRoutes'));
app.use('/api/contact-submissions', require('./routes/contactSubmissionRoutes'));
app.use('/api/jobs', require('./routes/jobPostingRoutes'));
app.use('/api/applications', require('./routes/jobApplicationRoutes'));
app.use('/api/blogs', require('./routes/blogRoutes'));
app.use('/api/blog-images', require('./routes/blogImageRoutes'));
app.use('/api/blog-data', require('./routes/blogDataRoute'));
app.use('/api/careers', require('./routes/careerRoutes'));
app.use('/api/image-proxy', require('./routes/imageProxyRoutes'));

const PORT = process.env.PORT || 6022;

app.listen(PORT, () => console.log(`Server started on port ${PORT}`));


