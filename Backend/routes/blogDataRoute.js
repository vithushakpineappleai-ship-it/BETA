const express = require('express');
const Blog = require('../models/Blog');
const urlHelper = require('../utils/urlHelper');
const router = express.Router();

const stripHtml = (html) => {
  if (!html) return '';
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/?[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
};

const buildExcerpt = (text, maxLength) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

const extractFirstImageSrc = (html) => {
  if (!html) return null;
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match ? match[1] : null;
};

// Route to get blog data in the format expected by frontend blogData.js
router.get('/frontend-data', async (req, res) => {
  try {
    // Get blogs (sorted by most recent)
    const blogs = await Blog.find({})
      .sort({ createdAt: -1 })
      .limit(20); // Limit to last 20 blogs

    // Format data to match frontend expectations
    const formattedBlogs = blogs.map(blog => {
      // Convert relative image paths in content to absolute URLs
      let processedContent = blog.content || '';
      if (processedContent) {
        // Replace relative /uploads/ paths with absolute URLs
        processedContent = processedContent.replace(
          /src="\/uploads\//g, 
          `src="/uploads/`
        );
      }
      
      const plainDescription = stripHtml(blog.description || '');
      const plainContent = stripHtml(blog.content || '');

      const featuredImage = blog.featuredImage || extractFirstImageSrc(processedContent);

      return {
        id: blog._id,
        title: blog.title,
        description: plainDescription || buildExcerpt(plainContent, 150),
        author: blog.author,
        date: new Date(blog.publishDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
        category: blog.category,
        tags: blog.tags || [],
        image: featuredImage || null,
        content: processedContent,
        slug: blog.slug,
        readingTime: blog.readingTime || 1,
        isPublished: blog.isPublished
      };
    });

    res.status(200).json(formattedBlogs);
  } catch (error) {
    console.error('Error fetching blog data for frontend:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
});

module.exports = router;


