const Blog = require('../models/Blog');

/**
 * Health check function to verify blog functionality
 */
const checkBlogHealth = async () => {
  try {
    // Test database connectivity by counting blogs
    const blogCount = await Blog.countDocuments();
    
    // Check if we can create a temporary blog entry (won't save it)
    const testBlogData = {
      title: 'Health Check Test',
      category: 'System',
      author: 'System',
      content: 'This is a health check test',
      isPublished: false
    };
    
    // Validate the data structure
    const testBlog = new Blog(testBlogData);
    const validationErrors = testBlog.validateSync();
    
    return {
      status: 'healthy',
      blogCount,
      validation: validationErrors ? 'failed' : 'passed',
      validationErrors: validationErrors ? validationErrors.errors : null
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message
    };
  }
};

module.exports = {
  checkBlogHealth
};