const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

// MIME type mapping
const mimeTypes = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.jfif': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

// Image proxy endpoint for controlled image delivery
router.get('/proxy-image', (req, res) => {
  try {
    const imageUrl = req.query.url;
    
    if (!imageUrl) {
      return res.status(400).json({ 
        success: false, 
        error: 'URL parameter is required' 
      });
    }
    
    let parsedUrl;
    try {
      parsedUrl = new URL(imageUrl);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: 'Invalid URL format'
      });
    }

    const allowedHosts = new Set([
      'paiwebsiteqa.pineappleai.cloud',
      'paiwebsitedev.pineappleai.cloud',
      'paiwebsitebeta.pineappleai.cloud',
      'pineappleai.cloud'
    ]);

    const isAllowedProtocol = parsedUrl.protocol === 'https:';
    const isAllowedHost = allowedHosts.has(parsedUrl.hostname);
    const isUploadsPath = parsedUrl.pathname.startsWith('/uploads/');

    if (!isAllowedProtocol || !isAllowedHost || !isUploadsPath) {
      return res.status(403).json({ 
        success: false, 
        error: 'Invalid image source - only approved uploads URLs are allowed' 
      });
    }
    
    // Additional security: ensure the filename doesn't contain path traversal
    const filename = path.basename(parsedUrl.pathname);
    if (filename.includes('..') || filename.includes('/')) {
      return res.status(403).json({ 
        success: false, 
        error: 'Invalid filename' 
      });
    }

    const isCurrentQaHost = parsedUrl.hostname === 'paiwebsitedev.pineappleai.cloud';
    if (isCurrentQaHost) {
      const filePath = path.join(__dirname, '../uploads', filename);

      // Additional validation: check if the resolved path is within the uploads directory
      const uploadsDir = path.resolve(__dirname, '../uploads');
      const resolvedPath = path.resolve(filePath);
      if (!resolvedPath.startsWith(uploadsDir)) {
        return res.status(403).json({
          success: false,
          error: 'Invalid file path'
        });
      }

      // Check if file exists
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          success: false,
          error: 'Image not found'
        });
      }

      // Get file extension and set proper content-type
      const ext = path.extname(filePath).toLowerCase();
      const contentType = mimeTypes[ext] || 'image/jpeg';

      // Additional validation: confirm file is actually an image by checking header
      const fileBuffer = fs.readFileSync(filePath);
      if (!isImageFile(fileBuffer)) {
        return res.status(400).json({
          success: false,
          error: 'File is not a valid image'
        });
      }

      // Send file with proper headers
      return res.sendFile(filePath, {
        headers: {
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=31536000',
          'Cross-Origin-Resource-Policy': 'cross-origin',
          'X-Content-Type-Options': 'nosniff'
        }
      });
    }

    // For approved remote env hosts (dev/beta/live), proxy directly from source.
    fetch(imageUrl)
      .then(async (remoteResponse) => {
        if (!remoteResponse.ok) {
          return res.status(remoteResponse.status).json({
            success: false,
            error: `Remote image fetch failed with status ${remoteResponse.status}`
          });
        }

        const arrayBuffer = await remoteResponse.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        if (!isImageFile(buffer)) {
          return res.status(400).json({
            success: false,
            error: 'Remote file is not a valid image'
          });
        }

        const contentType = remoteResponse.headers.get('content-type') || (mimeTypes[path.extname(filename).toLowerCase()] || 'image/jpeg');
        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', 'public, max-age=31536000');
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        return res.status(200).send(buffer);
      })
      .catch((remoteError) => {
        console.error('Remote image proxy error:', remoteError);
        return res.status(502).json({
          success: false,
          error: 'Unable to fetch image from remote host'
        });
      });
    
  } catch (error) {
    console.error('Image proxy error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
});

// Helper function to check if buffer contains valid image signature
function isImageFile(buffer) {
  if (!buffer || buffer.length < 4) return false;
  
  // Check for common image file signatures (magic bytes)
  const signatures = [
    // JPEG
    [0xFF, 0xD8, 0xFF],
    // PNG
    [0x89, 0x50, 0x4E, 0x47],
    // GIF
    [0x47, 0x49, 0x46, 0x38],
    // BMP
    [0x42, 0x4D],
    // WebP
    [0x52, 0x49, 0x46, 0x46], // Actually checks for RIFF (WebP container)
  ];
  
  for (const sig of signatures) {
    let match = true;
    for (let i = 0; i < sig.length; i++) {
      if (buffer[i] !== sig[i]) {
        match = false;
        break;
      }
    }
    if (match) return true;
  }
  
  // Special check for JFIF files which might have JPEG signature
  if (buffer[0] === 0xFF && buffer[1] === 0xD8) return true;
  
  return false;
}

// Health check endpoint
router.get('/proxy-health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Image proxy is running',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
