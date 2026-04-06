// Hardcoded hosted base URL for all uploaded file/image URLs.
const HOST_BASE_URL = 'https://paiwebsitedev.pineappleai.cloud';

function getBaseUrl() {
  return HOST_BASE_URL;
}

function ensureUploadPath(fileRef) {
  if (fileRef.startsWith('/uploads/')) return fileRef;
  if (fileRef.startsWith('uploads/')) return `/${fileRef}`;
  return `/uploads/${fileRef}`;
}

// Generate absolute URL for uploaded files on hosted domain.
function getFileUrl(fileRef) {
  if (!fileRef) return '';

  if (fileRef.startsWith('http://') || fileRef.startsWith('https://')) {
    return fileRef;
  }

  const uploadPath = ensureUploadPath(fileRef);
  return `${HOST_BASE_URL}${uploadPath}`;
}

// Convert relative paths to absolute URLs on hosted domain.
function convertToAbsoluteUrl(relativePath) {
  if (!relativePath) return '';

  if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
    return relativePath;
  }

  if (relativePath.startsWith('/')) {
    return `${HOST_BASE_URL}${relativePath}`;
  }

  return `${HOST_BASE_URL}/${relativePath}`;
}

module.exports = {
  getBaseUrl,
  getFileUrl,
  convertToAbsoluteUrl
};
