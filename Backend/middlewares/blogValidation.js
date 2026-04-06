const { body, validationResult } = require('express-validator');
const xss = require('xss');

// Validation middleware for creating a blog
const validateCreateBlog = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  
  body('category')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Category is required'),
  
  body('author')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Author is required'),
  
  body('content')
    .optional()
    .isLength({ min: 10 })
    .withMessage('Content must be at least 10 characters long'),
  
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  
  body('tags')
    .optional()
    .isArray({ max: 20 })
    .withMessage('Cannot have more than 20 tags'),
  
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Each tag must be between 1 and 50 characters'),
  
  body('isPublished')
    .optional()
    .isBoolean()
    .withMessage('isPublished must be a boolean value'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  }
];

// Validation middleware for updating a blog
const validateUpdateBlog = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  
  body('category')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Category must have at least 1 character'),
  
  body('author')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Author must have at least 1 character'),
  
  body('content')
    .optional()
    .isLength({ min: 10 })
    .withMessage('Content must be at least 10 characters long'),
  
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  
  body('tags')
    .optional()
    .isArray({ max: 20 })
    .withMessage('Cannot have more than 20 tags'),
  
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Each tag must be between 1 and 50 characters'),
  
  body('isPublished')
    .optional()
    .isBoolean()
    .withMessage('isPublished must be a boolean value'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  }
];

// Generic input sanitization for blog content
const sanitizeBlogInput = (req, res, next) => {
  // Apply XSS cleaning to specific fields
  if (req.body) {
    if (typeof req.body.title === 'string') {
      req.body.title = xss(req.body.title);
    }
    if (typeof req.body.description === 'string') {
      req.body.description = xss(req.body.description);
    }
    if (typeof req.body.content === 'string') {
      // Don't apply xss to content since it may contain HTML for rich text editor
      // Instead, we'll sanitize during rendering on the frontend
    }
    if (typeof req.body.author === 'string') {
      req.body.author = xss(req.body.author);
    }
    if (typeof req.body.category === 'string') {
      req.body.category = xss(req.body.category);
    }
  }
  next();
};

module.exports = {
  validateCreateBlog,
  validateUpdateBlog,
  sanitizeBlogInput
};