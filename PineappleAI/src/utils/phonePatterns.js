// src/utils/phonePatterns.js
export const phonePatterns = {
  // Sri Lanka
  "+94": {
    name: "Sri Lanka",
    pattern: /(\d{3})(\d{3})(\d{4})/, // 771 234 5678
    format: "$1-$2-$3",
    placeholder: "771-234-5678",
    minLength: 9,
    maxLength: 10,
    example: "771 234 5678"
  },
  // United States
  "+1": {
    name: "United States",
    pattern: /(\d{3})(\d{3})(\d{4})/,
    format: "($1) $2-$3",
    placeholder: "(555) 123-4567",
    minLength: 10,
    maxLength: 10,
    example: "(555) 123-4567"
  },
  // United Kingdom
  "+44": {
    name: "United Kingdom",
    pattern: /(\d{4})(\d{3})(\d{4})/, // 7444 123 4567
    format: "$1 $2 $3",
    placeholder: "7444 123 4567",
    minLength: 10,
    maxLength: 11,
    example: "7444 123 4567"
  },
  // India
  "+91": {
    name: "India",
    pattern: /(\d{5})(\d{5})/, // 98765 43210
    format: "$1 $2",
    placeholder: "98765 43210",
    minLength: 10,
    maxLength: 10,
    example: "98765 43210"
  },
  // Japan
  "+81": {
    name: "Japan",
    pattern: /(\d{4})(\d{4})/, // 090-1234-5678
    format: "$1-$2",
    placeholder: "090-1234-5678",
    minLength: 10,
    maxLength: 10,
    example: "090-1234-5678"
  },
  // Germany
  "+49": {
    name: "Germany",
    pattern: /(\d{4})(\d{7})/, // 151 12345678
    format: "$1 $2",
    placeholder: "151 12345678",
    minLength: 10,
    maxLength: 11,
    example: "151 12345678"
  },
  // France
  "+33": {
    name: "France",
    pattern: /(\d{1})(\d{2})(\d{2})(\d{2})(\d{2})/,
    format: "$1 $2 $3 $4 $5",
    placeholder: "6 12 34 56 78",
    minLength: 9,
    maxLength: 9,
    example: "6 12 34 56 78"
  },
  // Italy
  "+39": {
    name: "Italy",
    pattern: /(\d{3})(\d{6})/, // 333 1234567
    format: "$1 $2",
    placeholder: "333 1234567",
    minLength: 9,
    maxLength: 10,
    example: "333 1234567"
  },
  // Australia
  "+61": {
    name: "Australia",
    pattern: /(\d{4})(\d{3})(\d{3})/,
    format: "$1 $2 $3",
    placeholder: "412 345 678",
    minLength: 9,
    maxLength: 9,
    example: "412 345 678"
  },
  // Canada
  "+1": {
    name: "Canada",
    pattern: /(\d{3})(\d{3})(\d{4})/,
    format: "($1) $2-$3",
    placeholder: "(416) 123-4567",
    minLength: 10,
    maxLength: 10,
    example: "(416) 123-4567"
  },
  // China
  "+86": {
    name: "China",
    pattern: /(\d{3})(\d{4})(\d{4})/,
    format: "$1 $2 $3",
    placeholder: "138 0013 8000",
    minLength: 11,
    maxLength: 11,
    example: "138 0013 8000"
  },
  // Brazil
  "+55": {
    name: "Brazil",
    pattern: /(\d{2})(\d{4,5})(\d{4})/,
    format: "($1) $2-$3",
    placeholder: "(11) 98765-4321",
    minLength: 10,
    maxLength: 11,
    example: "(11) 98765-4321"
  },
  // Russia
  "+7": {
    name: "Russia",
    pattern: /(\d{3})(\d{3})(\d{2})(\d{2})/,
    format: "($1) $2-$3-$4",
    placeholder: "(912) 345-67-89",
    minLength: 10,
    maxLength: 10,
    example: "(912) 345-67-89"
  },
  // Mexico
  "+52": {
    name: "Mexico",
    pattern: /(\d{3})(\d{3})(\d{4})/,
    format: "$1 $2 $3",
    placeholder: "551 234 5678",
    minLength: 10,
    maxLength: 10,
    example: "551 234 5678"
  },
  // South Korea
  "+82": {
    name: "South Korea",
    pattern: /(\d{3})(\d{3,4})(\d{4})/,
    format: "$1-$2-$3",
    placeholder: "010-1234-5678",
    minLength: 9,
    maxLength: 10,
    example: "010-1234-5678"
  },
  // Netherlands
  "+31": {
    name: "Netherlands",
    pattern: /(\d{2})(\d{7})/,
    format: "$1 $2",
    placeholder: "6 12345678",
    minLength: 9,
    maxLength: 9,
    example: "6 12345678"
  },
  // Sweden
  "+46": {
    name: "Sweden",
    pattern: /(\d{2})(\d{2})(\d{2})(\d{2})/,
    format: "$1-$2-$3-$4",
    placeholder: "70-123 45 67",
    minLength: 9,
    maxLength: 9,
    example: "70-123 45 67"
  },
  // Norway
  "+47": {
    name: "Norway",
    pattern: /(\d{3})(\d{2})(\d{3})/,
    format: "$1 $2 $3",
    placeholder: "400 12 345",
    minLength: 8,
    maxLength: 8,
    example: "400 12 345"
  },
  // Denmark
  "+45": {
    name: "Denmark",
    pattern: /(\d{2})(\d{2})(\d{2})(\d{2})/,
    format: "$1 $2 $3 $4",
    placeholder: "20 12 34 56",
    minLength: 8,
    maxLength: 8,
    example: "20 12 34 56"
  },
  // South Africa
  "+27": {
    name: "South Africa",
    pattern: /(\d{2})(\d{3})(\d{4})/,
    format: "$1 $2 $3",
    placeholder: "71 123 4567",
    minLength: 9,
    maxLength: 9,
    example: "71 123 4567"
  },
  // Egypt
  "+20": {
    name: "Egypt",
    pattern: /(\d{3})(\d{3})(\d{4})/,
    format: "$1 $2 $3",
    placeholder: "100 123 4567",
    minLength: 10,
    maxLength: 10,
    example: "100 123 4567"
  },
  // Nigeria
  "+234": {
    name: "Nigeria",
    pattern: /(\d{3})(\d{3})(\d{4})/,
    format: "$1 $2 $3",
    placeholder: "802 123 4567",
    minLength: 10,
    maxLength: 10,
    example: "802 123 4567"
  },
  // Kenya
  "+254": {
    name: "Kenya",
    pattern: /(\d{2})(\d{3})(\d{5})/,
    format: "$1 $2 $3",
    placeholder: "711 234 567",
    minLength: 9,
    maxLength: 9,
    example: "711 234 567"
  },
  // United Arab Emirates
  "+971": {
    name: "United Arab Emirates",
    pattern: /(\d{2})(\d{3})(\d{4})/,
    format: "$1 $2 $3",
    placeholder: "50 123 4567",
    minLength: 9,
    maxLength: 9,
    example: "50 123 4567"
  },
  // Saudi Arabia
  "+966": {
    name: "Saudi Arabia",
    pattern: /(\d{3})(\d{3})(\d{4})/,
    format: "$1 $2 $3",
    placeholder: "501 234 5678",
    minLength: 9,
    maxLength: 9,
    example: "501 234 5678"
  },
  // Singapore
  "+65": {
    name: "Singapore",
    pattern: /(\d{4})(\d{4})/,
    format: "$1 $2",
    placeholder: "8123 4567",
    minLength: 8,
    maxLength: 8,
    example: "8123 4567"
  },
  // Malaysia
  "+60": {
    name: "Malaysia",
    pattern: /(\d{3})(\d{3})(\d{4})/,
    format: "$1-$2 $3",
    placeholder: "12-345 6789",
    minLength: 9,
    maxLength: 10,
    example: "12-345 6789"
  },
  // Thailand
  "+66": {
    name: "Thailand",
    pattern: /(\d{3})(\d{3})(\d{4})/,
    format: "$1 $2 $3",
    placeholder: "81 234 5678",
    minLength: 9,
    maxLength: 9,
    example: "81 234 5678"
  },
  // Indonesia
  "+62": {
    name: "Indonesia",
    pattern: /(\d{3})(\d{3})(\d{4})/,
    format: "$1 $2 $3",
    placeholder: "811 234 5678",
    minLength: 9,
    maxLength: 10,
    example: "811 234 5678"
  },
  // Philippines
  "+63": {
    name: "Philippines",
    pattern: /(\d{4})(\d{3})(\d{4})/,
    format: "$1 $2 $3",
    placeholder: "917 123 4567",
    minLength: 10,
    maxLength: 10,
    example: "917 123 4567"
  }
};

// Default pattern for countries not in the list
export const defaultPattern = {
  name: "Generic",
  pattern: /(\d{3})(\d{3})(\d{4})/,
  format: "$1-$2-$3",
  placeholder: "123-456-7890",
  minLength: 7,
  maxLength: 15,
  example: "123-456-7890"
};

// Function to get pattern based on country code
export const getPatternByCountryCode = (countryCode) => {
  // Normalize the country code by removing any leading +
  const normalizedCode = countryCode.startsWith('+') ? countryCode : `+${countryCode}`;
  return phonePatterns[normalizedCode] || defaultPattern;
};

// Function to format phone number based on country pattern
export const formatPhoneNumber = (value, countryCode) => {
  const patternInfo = getPatternByCountryCode(countryCode);
  const digitsOnly = value.replace(/[^0-9]/g, '');
  
  // Get the pattern for this country
  const { pattern, format, minLength, maxLength } = patternInfo;
  
  // Check if the number has enough digits to apply the pattern
  if (digitsOnly.length >= minLength) {
    // Apply the pattern if it matches
    const formatted = digitsOnly.replace(pattern, format);
    return formatted;
  }
  
  // If not enough digits, return as is but limit to max length
  return digitsOnly.substring(0, maxLength);
};

// Function to validate phone number based on country pattern
export const validatePhoneNumber = (value, countryCode) => {
  const patternInfo = getPatternByCountryCode(countryCode);
  const digitsOnly = value.replace(/[^0-9]/g, '');
  
  // Check if the number length is within the acceptable range
  const { minLength, maxLength } = patternInfo;
  
  return {
    isValid: digitsOnly.length >= minLength && digitsOnly.length <= maxLength,
    normalized: `+${countryCode.replace('+', '')}${digitsOnly}`,
    formatted: formatPhoneNumber(value, countryCode)
  };
};

// Function to create masked phone number format with 'x' characters for just the number part
export const createMaskedNumberFormat = (countryCode) => {
  // Get the pattern info for this country to determine expected length
  const patternInfo = getPatternByCountryCode(countryCode);
  const { minLength, maxLength, pattern, format } = patternInfo;
  
  // Determine the total length of the phone number digits after country code
  const totalDigitsExpected = Math.max(minLength, maxLength);
  
  // Create a dummy digit string that will match the pattern
  // Use '1' as the dummy digit to ensure the pattern matches
  const dummyDigits = '1'.repeat(totalDigitsExpected);
  
  // Apply the pattern to the dummy digits to get the formatted structure
  let formattedStructure = dummyDigits;
  if (pattern && format) {
    try {
      // Format the dummy digits to get the structural format
      formattedStructure = dummyDigits.replace(pattern, format);
      
      // Replace all digits in the formatted structure with X's
      // This preserves the formatting characters like dashes, spaces, parentheses
      const masked = formattedStructure.replace(/[1-9]/g, 'X').replace(/0/g, 'X');
      return masked;
    } catch (e) {
      // If pattern replacement fails, return simple X's
      return 'X'.repeat(totalDigitsExpected);
    }
  }
  
  return 'X'.repeat(totalDigitsExpected);
};
