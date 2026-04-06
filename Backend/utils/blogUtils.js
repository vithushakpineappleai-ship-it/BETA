/**
 * Format blog data for API response (removes sensitive fields)
 */
const stripHtml = (html) => {
  if (!html) return "";
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/?[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, "\"")
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
};

const buildExcerpt = (text, maxLength) => {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
};

const extractFirstImageSrc = (html) => {
  if (!html) return null;
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match ? match[1] : null;
};

const formatBlogResponse = (blog) => {
  if (!blog) return null;
  
  // Convert to plain object if it's a Mongoose document
  const blogObj = blog.toObject ? blog.toObject() : blog;
  
  const plainContent = stripHtml(blogObj.content || "");
  const plainDescription = stripHtml(blogObj.description || "");

  // Calculate reading time
  const wordsPerMinute = 200;
  const wordCount = plainContent.split(/\s+/).filter(Boolean).length;
  const readingTime = Math.ceil(wordCount / wordsPerMinute);

  // Convert relative image paths in content to absolute URLs
  let processedContent = blogObj.content || '';
  if (processedContent) {
    // Replace relative /uploads/ paths with absolute URLs using the URL helper
    const urlHelper = require('./urlHelper');
    const baseUrl = urlHelper.getBaseUrl();
    processedContent = processedContent.replace(
      /src="\/uploads\//g, 
      `src="${baseUrl}/uploads/`
    );
  }
  
  // Process featured image URL (fallback to first image in content)
  let processedFeaturedImage = blogObj.featuredImage || extractFirstImageSrc(processedContent);
  if (processedFeaturedImage && processedFeaturedImage.startsWith('/uploads/')) {
    const urlHelper = require('./urlHelper');
    processedFeaturedImage = urlHelper.convertToAbsoluteUrl(processedFeaturedImage);
  }
  
  return {
    id: blogObj._id,
    title: blogObj.title,
    category: blogObj.category,
    author: blogObj.author,
    tags: blogObj.tags || [],
    publishDate: blogObj.publishDate,
    description: plainDescription || buildExcerpt(plainContent, 150),
    content: processedContent,
    featuredImage: processedFeaturedImage,
    images: blogObj.images || [],
    isPublished: blogObj.isPublished,
    viewCount: blogObj.viewCount || 0,
    likes: blogObj.likes || 0,
    slug: blogObj.slug,
    readingTime: readingTime,
    createdAt: blogObj.createdAt,
    updatedAt: blogObj.updatedAt
  };
};

module.exports = {
  formatBlogResponse
};

