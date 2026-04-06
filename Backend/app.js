const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Connect to database
connectDB();

// Init Middleware
app.use(cors());
app.use(express.json({ extended: false }));

// Define Routes
app.use('/api/auth', require('./routes/authRoutes'));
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
app.use('/api/blog-data', require('./routes/blogDataRoute'));
app.use('/api/careers', require('./routes/careerRoutes'));

module.exports = app;