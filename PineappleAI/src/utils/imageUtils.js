// Utility functions for image handling and proxy testing

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'https://paiwebsitedev.pineappleai.cloud';
const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || 'https://paiwebsitedev.pineappleai.cloud';

const toAbsoluteUrl = (value) => {
  if (!value || typeof value !== "string") return "";
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  return `${API_ORIGIN}${value.startsWith("/") ? value : `/${value}`}`;
};

// Test if image proxy is working
export const testImageProxy = async (imageUrl) => {
  try {
    const proxyUrl = `${API_BASE_URL}/api/image-proxy/proxy-image?url=${encodeURIComponent(imageUrl)}`;
    const response = await fetch(proxyUrl, { method: 'HEAD' });
    return response.ok;
  } catch (error) {
    console.error('Proxy test failed:', error);
    return false;
  }
};

// Get proxied image URL
export const getProxiedImageUrl = (imageUrl) => {
  if (!imageUrl) return '';
  return `${API_BASE_URL}/api/image-proxy/proxy-image?url=${encodeURIComponent(imageUrl)}`;
};

// Resolve API image URLs and proxy uploaded files to avoid mixed content/CORS issues
export const resolveApiImageUrl = (imagePath) => {
  const absoluteUrl = toAbsoluteUrl(imagePath);
  if (!absoluteUrl) return "";
  if (absoluteUrl.includes("/uploads/")) {
    return getProxiedImageUrl(absoluteUrl);
  }
  return absoluteUrl;
};

// Check if image is accessible directly
export const isImageAccessible = async (imageUrl) => {
  try {
    const response = await fetch(imageUrl, { method: 'HEAD' });
    return response.ok && response.headers.get('content-type')?.startsWith('image/');
  } catch (error) {
    return false;
  }
};

// Preload image with fallback handling
export const preloadImageWithFallback = (imageUrl, fallbackUrl) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ success: true, url: imageUrl });
    img.onerror = () => resolve({ success: false, url: fallbackUrl });
    img.src = imageUrl;
  });
};
