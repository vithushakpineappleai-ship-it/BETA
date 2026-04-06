const express = require('express');
const { adminProtect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');
const path = require('path');

const router = express.Router();

// Upload blog image
router.post('/upload-image', adminProtect, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    // Return the URL where the image can be accessed
    const urlHelper = require('../utils/urlHelper');
    const imageUrl = urlHelper.getFileUrl(req.file.filename);
    
    res.status(200).json({
      success: true,
      message: 'Image uploaded successfully',
      data: {
        url: imageUrl,
        filename: req.file.filename
      }
    });
  } catch (error) {
    console.error('Error uploading blog image:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
});

module.exports = router;