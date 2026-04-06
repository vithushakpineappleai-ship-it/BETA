import { API_BASE_URL } from "../config/api";
import { getToken, logout } from '../utils/auth';

// Base URL for API calls
// Generic function to make authenticated API calls
export const apiCall = async (endpoint, options = {}) => {
  const token = getToken();
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    },
    ...options,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    // If unauthorized, logout the user
    if (response.status === 401) {
      logout();
      window.location.href = '/admin/login';
      return null;
    }
    
    const data = await response.json();
    return { success: response.ok, data, status: response.status };
  } catch (error) {
    console.error('API call error:', error);
    return { success: false, error: error.message };
  }
};

// Specific API functions for different endpoints
export const apiGet = async (endpoint) => {
  return apiCall(endpoint, { method: 'GET' });
};

export const apiPost = async (endpoint, body) => {
  return apiCall(endpoint, {
    method: 'POST',
    body: JSON.stringify(body),
  });
};

export const apiPut = async (endpoint, body) => {
  return apiCall(endpoint, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
};

export const apiDelete = async (endpoint) => {
  return apiCall(endpoint, { method: 'DELETE' });
};
