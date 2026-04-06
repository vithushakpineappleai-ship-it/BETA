// Shared validation utilities for forms across the website

// Import the new phone pattern functions
import { validatePhoneNumber } from './phonePatterns';

export const normalizeEmail = (email) => {
  return (email || "").trim();
};

export const validateEmail = (value) => {
  const email = normalizeEmail(value);
  if (!email) return false;
  // Basic RFC-style email with at least 2-char TLD
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return emailRegex.test(email);
};

// Allow letters, digits, spaces, apostrophes, periods and hyphens
// Require total length 2-50 and at least two alphabetic characters
export const validateName = (value) => {
  const name = (value || "").trim();
  if (name.length < 2 || name.length > 50) return false;
  const hasTwoLetters = (name.match(/[A-Za-z]/g) || []).length >= 2;
  if (!hasTwoLetters) return false;
  const allowedRegex = /^[A-Za-z0-9' .-]+$/;
  return allowedRegex.test(name);
};

// Updated phone validation to support country-specific patterns
// Accepts a full phone number with country code for validation
export const validatePhone = (value, countryCode = null) => {
  // If no specific country code is provided, try to extract it from the value
  if (!countryCode) {
    const digitsOnly = (value || "").replace(/[^0-9]/g, "");
    if (!digitsOnly) {
      return { isValid: false, normalized: "" };
    }

    // Try to determine country code from the number
    if (digitsOnly.startsWith("94") && digitsOnly.length > 10) {
      countryCode = "+94"; // Sri Lanka
    } else if (digitsOnly.startsWith("1") && digitsOnly.length === 11) {
      countryCode = "+1"; // US/Canada
    } else if (digitsOnly.startsWith("44") && digitsOnly.length > 10) {
      countryCode = "+44"; // UK
    } else if (digitsOnly.startsWith("91") && digitsOnly.length === 12) {
      countryCode = "+91"; // India
    } else if (digitsOnly.startsWith("81") && digitsOnly.length === 11) {
      countryCode = "+81"; // Japan
    } else if (digitsOnly.startsWith("49") && digitsOnly.length > 10) {
      countryCode = "+49"; // Germany
    } else if (digitsOnly.startsWith("33") && digitsOnly.length === 11) {
      countryCode = "+33"; // France
    } else if (digitsOnly.startsWith("39") && digitsOnly.length === 11) {
      countryCode = "+39"; // Italy
    } else if (digitsOnly.startsWith("61") && digitsOnly.length === 10) {
      countryCode = "+61"; // Australia
    } else if (digitsOnly.startsWith("86") && digitsOnly.length === 12) {
      countryCode = "+86"; // China
    } else if (digitsOnly.startsWith("7") && digitsOnly.length === 11) {
      countryCode = "+7"; // Russia
    } else if (digitsOnly.startsWith("55") && digitsOnly.length === 12) {
      countryCode = "+55"; // Brazil
    } else if (digitsOnly.startsWith("82") && digitsOnly.length === 11) {
      countryCode = "+82"; // South Korea
    } else if (digitsOnly.startsWith("31") && digitsOnly.length === 10) {
      countryCode = "+31"; // Netherlands
    } else if (digitsOnly.startsWith("46") && digitsOnly.length === 9) {
      countryCode = "+46"; // Sweden
    } else if (digitsOnly.startsWith("47") && digitsOnly.length === 8) {
      countryCode = "+47"; // Norway
    } else if (digitsOnly.startsWith("45") && digitsOnly.length === 8) {
      countryCode = "+45"; // Denmark
    } else if (digitsOnly.startsWith("27") && digitsOnly.length === 10) {
      countryCode = "+27"; // South Africa
    } else if (digitsOnly.startsWith("20") && digitsOnly.length === 10) {
      countryCode = "+20"; // Egypt
    } else if (digitsOnly.startsWith("234") && digitsOnly.length === 12) {
      countryCode = "+234"; // Nigeria
    } else if (digitsOnly.startsWith("254") && digitsOnly.length === 10) {
      countryCode = "+254"; // Kenya
    } else if (digitsOnly.startsWith("971") && digitsOnly.length === 10) {
      countryCode = "+971"; // UAE
    } else if (digitsOnly.startsWith("966") && digitsOnly.length === 10) {
      countryCode = "+966"; // Saudi Arabia
    } else if (digitsOnly.startsWith("65") && digitsOnly.length === 8) {
      countryCode = "+65"; // Singapore
    } else if (digitsOnly.startsWith("60") && digitsOnly.length >= 10) {
      countryCode = "+60"; // Malaysia
    } else if (digitsOnly.startsWith("66") && digitsOnly.length === 10) {
      countryCode = "+66"; // Thailand
    } else if (digitsOnly.startsWith("62") && digitsOnly.length >= 10) {
      countryCode = "+62"; // Indonesia
    } else if (digitsOnly.startsWith("63") && digitsOnly.length === 11) {
      countryCode = "+63"; // Philippines
    } else {
      // Default to Sri Lankan pattern if no specific pattern is detected
      countryCode = "+94";
    }
  }

  // Use the new country-specific validation
  return validatePhoneNumber(value, countryCode.replace('+', ''));
};

// Address: at least 5 characters and must contain at least one letter (letters+numbers or letters-only allowed, but not numbers-only)
export const validateAddress = (value) => {
  const address = (value || "").trim();
  if (address.length < 5) return false;
  const hasLetters = /[A-Za-z]/.test(address);
  const hasNumbers = /[0-9]/.test(address);
  return hasLetters; // Must have at least one letter, numbers are optional
};

// LinkedIn URL: require http/https, linkedin.com domain, and proper username format
export const validateLinkedIn = (value) => {
  const url = (value || "").trim();
  if (!url) return false;
  // Match linkedin.com/in/username or linkedin.com/pub/username patterns with at least one character for username
  const linkedInRegex = /^https?:\/\/(www\.)?linkedin\.com\/(in|pub)\/[^\/\s]+$/i;
  return linkedInRegex.test(url);
};

// Resume validation: PDF only, max 10MB
// Returns { isValid, error?: string }
export const validateResume = (file) => {
  if (!file) {
    return { isValid: false, error: "Please upload your resume (PDF only)" };
  }

  if (file.type !== "application/pdf") {
    return {
      isValid: false,
      error: "Please upload a PDF file only. Other file formats are not supported.",
    };
  }

  const maxSizeBytes = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSizeBytes) {
    return {
      isValid: false,
      error: "File size should be less than 10MB",
    };
  }

  return { isValid: true };
};

