const fs = require('fs');
const path = require('path');
const urlHelper = require('./urlHelper');
const { v4: uuidv4 } = require('uuid');

/**
 * Process blog content to extract and save base64 images
 * @param {string} content - The blog content HTML string
 * @returns {Promise<{processedContent: string, images: Array}>} - Processed content and saved images
 */
const processBlogContentImages = async (content) => {
  if (!content) return { processedContent: content, images: [] };
  
  const base64ImageRegex = /<img[^>]*src\s*=\s*["']data:image\/([^"';]+);base64,([^"';]+)["'][^>]*>/gi;
  let processedContent = content;
  const images = [];
  
  let match;
  while ((match = base64ImageRegex.exec(content)) !== null) {
    const fullMatch = match[0];
    const imageType = match[1]; // e.g., 'jpeg', 'png', 'gif'
    const base64Data = match[2];
    
    if (!imageType || !base64Data) continue;
    
    try {
      // Decode base64 and save image
      const imageBuffer = Buffer.from(base64Data, 'base64');
      
      // Generate unique filename
      const filename = `blog-image-${uuidv4()}.${imageType}`;
      const filepath = path.join(__dirname, '..', 'uploads', filename);
      
      // Write image to uploads folder
      await fs.promises.writeFile(filepath, imageBuffer);
      
      // Create public URL
      const imageUrl = `/uploads/${filename}`;
      
      // Replace base64 image with public URL
      processedContent = processedContent.replace(fullMatch, `<img src="${imageUrl}" alt="Blog Image" />`);
      
      // Add to images array
      images.push({
        url: imageUrl,
        filename: filename
      });
    } catch (error) {
      console.error('Error processing blog image:', error);
      // If there's an error, keep the original base64 image
      continue;
    }
  }
  
  return { processedContent, images };
};

/**
 * Convert relative image URLs to absolute URLs in blog content
 * @param {string} content - The blog content HTML string
 * @returns {string} - Content with absolute image URLs
 */
const convertRelativeUrlsToAbsolute = (content) => {
  if (!content) return content;
  
  // Replace relative /uploads/ paths with absolute URLs
  const processedContent = content.replace(
    /src="\/uploads\//g, 
    `src="/uploads/`
  );
  
  return processedContent;
};

/**
 * Extract image URLs from blog content
 * @param {string} content - The blog content HTML string
 * @returns {Array<string>} - Array of image URLs found in content
 */
const extractImageUrlsFromContent = (content) => {
  if (!content) return [];
  
  const imgRegex = /<img[^>]*src\s*=\s*["']([^"']+)["'][^>]*>/gi;
  const urls = [];
  let match;
  
  while ((match = imgRegex.exec(content)) !== null) {
    const url = match[1];
    // Only include URLs that point to our uploads directory
    if (url && url.startsWith('/uploads/')) {
      urls.push(url);
    }
  }
  
  return urls;
};

/**
 * Clean up unused images when blog is updated
 * @param {Object} oldBlog - Previous version of the blog
 * @param {Object} newBlog - Updated version of the blog
 */
const cleanupUnusedImages = async (oldBlog, newBlog) => {
  if (!oldBlog || !newBlog) return;
  
  const oldImages = extractImageUrlsFromContent(oldBlog.content) || [];
  const newImages = extractImageUrlsFromContent(newBlog.content) || [];
  
  // Find images that were in old content but not in new content
  const imagesToDelete = oldImages.filter(img => !newImages.includes(img));
  
  // Delete unused images
  for (const imageUrl of imagesToDelete) {
    try {
      const imagePath = path.join(__dirname, '..', imageUrl);
      if (fs.existsSync(imagePath)) {
        await fs.promises.unlink(imagePath);
      }
    } catch (error) {
      console.error('Error deleting unused image:', error);
    }
  }
};

module.exports = {
  processBlogContentImages,
  convertRelativeUrlsToAbsolute,
  extractImageUrlsFromContent,
  cleanupUnusedImages
};

