const Blog = require('../models/Blog');
const { processBlogContentImages, convertRelativeUrlsToAbsolute, cleanupUnusedImages } = require('../utils/blogImageUpload');
const { formatBlogResponse } = require('../utils/blogUtils');

const extractFirstImageSrc = (html) => {
  if (!html) return null;
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match ? match[1] : null;
};

// @desc    Get all blogs
// @route   GET /api/blogs
// @access  Public
const getBlogs = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    // Build filter object
    const filter = {};
    
    if (category) {
      filter.category = category;
    }
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Calculate skip value for pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Sorting
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    
    const blogs = await Blog.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Blog.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: blogs.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: blogs.map(formatBlogResponse)
    });
  } catch (error) {
    console.error('Error getting blogs:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Get blog by ID
// @route   GET /api/blogs/:id
// @access  Public
const getBlogById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const blog = await Blog.findById(id);
    
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }
    
    // Increment view count
    await Blog.findByIdAndUpdate(id, { $inc: { viewCount: 1 } });
    
    res.status(200).json({
      success: true,
      data: formatBlogResponse(blog)
    });
  } catch (error) {
    console.error('Error getting blog by ID:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog ID format'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Get all blogs (admin)
// @route   GET /api/blogs/admin
// @access  Private/Admin
const getAllBlogsAdmin = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, isPublished, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    // Build filter object
    const filter = {};
    
    if (isPublished !== undefined) {
      filter.isPublished = isPublished === 'true';
    }
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Calculate skip value for pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Sorting
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    
    const blogs = await Blog.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Blog.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: blogs.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: blogs.map(formatBlogResponse)
    });
  } catch (error) {
    console.error('Error getting all blogs (admin):', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Create blog
// @route   POST /api/blogs
// @access  Private/Admin
const createBlog = async (req, res) => {
  try {
    console.log('Request body:', req.body);
    console.log('Title type:', typeof req.body.title);
    console.log('Title value:', req.body.title);
    
    const { title, category, author, tags, content, description, isPublished } = req.body;
    
    // Parse tags if it's a string (comma separated)
    let parsedTags = [];
    if (typeof tags === 'string') {
      parsedTags = tags.split(',').map(tag => tag.trim()).filter(tag => tag);
    } else if (Array.isArray(tags)) {
      parsedTags = tags;
    }
    
    // Process embedded images in content
    const { processedContent: base64ProcessedContent, images } = await processBlogContentImages(content);
    
    // Convert any remaining relative URLs to absolute URLs
    const finalProcessedContent = convertRelativeUrlsToAbsolute(base64ProcessedContent);
    
    console.log('Title length debug:', {
      originalTitle: title,
      titleLength: title.length,
      trimmedTitle: title.trim(),
      trimmedLength: title.trim().length
    });
    
    const blogData = {
      title,
      category,
      author,
      tags: parsedTags,
      content: finalProcessedContent,
      description,
      isPublished: isPublished || false,
      images: images
    };
    
    // If featured image was uploaded
    if (req.file) {
      const urlHelper = require('../utils/urlHelper');
      blogData.featuredImage = urlHelper.getFileUrl(req.file.filename);
    } else {
      const firstImageSrc = extractFirstImageSrc(finalProcessedContent);
      if (firstImageSrc) {
        const urlHelper = require('../utils/urlHelper');
        blogData.featuredImage = urlHelper.convertToAbsoluteUrl(firstImageSrc);
      }
    }
    
    const blog = await Blog.create(blogData);
    
    res.status(201).json({
      success: true,
      message: 'Blog created successfully',
      data: formatBlogResponse(blog)
    });
  } catch (error) {
    console.error('Error creating blog:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Update blog
// @route   PUT /api/blogs/:id
// @access  Private/Admin
const updateBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, category, author, tags, content, description, isPublished } = req.body;
    
    const blog = await Blog.findById(id);
    
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }
    
    // Parse tags if it's a string (comma separated)
    let parsedTags = [];
    if (typeof tags === 'string') {
      parsedTags = tags.split(',').map(tag => tag.trim()).filter(tag => tag);
    } else if (Array.isArray(tags)) {
      parsedTags = tags;
    }
    
    // Process embedded images in content
    const { processedContent: base64ProcessedContent, images } = await processBlogContentImages(content);
    
    // Convert any remaining relative URLs to absolute URLs
    const finalProcessedContent = convertRelativeUrlsToAbsolute(base64ProcessedContent);
    
    const updateData = {};
    
    if (title !== undefined) updateData.title = title;
    if (category !== undefined) updateData.category = category;
    if (author !== undefined) updateData.author = author;
    if (parsedTags.length > 0) updateData.tags = parsedTags;
    if (content !== undefined) updateData.content = finalProcessedContent;
    if (description !== undefined) updateData.description = description;
    if (isPublished !== undefined) updateData.isPublished = isPublished;
    if (images && images.length > 0) updateData.images = images;
    
    // If featured image was uploaded
    if (req.file) {
      const urlHelper = require('../utils/urlHelper');
      updateData.featuredImage = urlHelper.getFileUrl(req.file.filename);
    } else if (content !== undefined) {
      const firstImageSrc = extractFirstImageSrc(finalProcessedContent);
      if (firstImageSrc) {
        const urlHelper = require('../utils/urlHelper');
        updateData.featuredImage = urlHelper.convertToAbsoluteUrl(firstImageSrc);
      }
    }
    
    // Get the old blog for image cleanup
    const oldBlog = { ...blog.toObject() };
    
    const updatedBlog = await Blog.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    );
    
    // Clean up unused images
    await cleanupUnusedImages(oldBlog, updatedBlog);
    
    res.status(200).json({
      success: true,
      message: 'Blog updated successfully',
      data: formatBlogResponse(updatedBlog)
    });
  } catch (error) {
    console.error('Error updating blog:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog ID format'
      });
    }
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Delete blog
// @route   DELETE /api/blogs/:id
// @access  Private/Admin
const deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;
    
    const blog = await Blog.findById(id);
    
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }
    
    await Blog.findByIdAndDelete(id);
    
    res.status(200).json({
      success: true,
      message: 'Blog deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting blog:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog ID format'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

module.exports = {
  getBlogs,
  getBlogById,
  getAllBlogsAdmin,
  createBlog,
  updateBlog,
  deleteBlog
};
