const multer = require('multer');
const path = require('path');

// Set storage engine
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: function(req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

// Init upload
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5000000 // 5MB max file size
  },
  fileFilter: function(req, file, cb) {
    checkFileType(file, cb);
  }
});

// Check file type
function checkFileType(file, cb) {
  // Allowed extensions
  const allowedExtensions = /\.(jpeg|jpg|png|gif|webp|jfif|heic|heif|avif|pdf|doc|docx)$/i;
  
  // Allowed MIME types
  const allowedMimeTypes = /image\/jpeg|image\/jpg|image\/png|image\/gif|image\/webp|image\/heic|image\/heif|image\/avif|application\/pdf|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document/i;
  
  // Check extension
  const hasValidExtension = allowedExtensions.test(file.originalname);
  
  // Check MIME type
  const hasValidMimeType = allowedMimeTypes.test(file.mimetype);
  const isAnyImageMime = typeof file.mimetype === 'string' && file.mimetype.startsWith('image/');

  // Accept any image/* or explicitly allowed doc types
  if ((isAnyImageMime || hasValidMimeType) && (isAnyImageMime || hasValidExtension)) {
    return cb(null, true);
  } else {
    console.log('File validation failed:');
    console.log('Original name:', file.originalname);
    console.log('MIME type:', file.mimetype);
    console.log('Extension valid:', hasValidExtension);
    console.log('MIME type valid:', hasValidMimeType);
    console.log('Image MIME:', isAnyImageMime);
    cb(new Error('Only JPEG, JPG, PNG, GIF, WEBP images and PDF, DOC, DOCX documents are allowed!'));
  }
}

module.exports = upload;
