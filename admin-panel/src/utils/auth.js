// Utility functions for admin panel authentication

// Check if user is authenticated
export const isAuthenticated = () => {
  const token = localStorage.getItem('adminToken');
  if (!token) {
    return false;
  }

  // Check if token is expired (simple check - in production, you might want to decode the JWT)
  try {
    const storedUser = localStorage.getItem('adminUser');
    if (!storedUser) {
      return false;
    }
    
    // In a real application, you would decode the JWT and check the expiration
    // For now, we'll just check if the token exists
    return true;
  } catch (error) {
    console.error('Error checking authentication:', error);
    return false;
  }
};

// Get authentication token
export const getToken = () => {
  return localStorage.getItem('adminToken');
};

// Get user data
export const getUser = () => {
  const userData = localStorage.getItem('adminUser');
  if (!userData) {
    return null;
  }
  
  try {
    return JSON.parse(userData);
  } catch (error) {
    console.error('Error parsing user data:', error);
    return null;
  }
};

// Logout function
export const logout = () => {
  console.log('Executing logout function');
  console.log('Tokens before logout:', {
    adminToken: localStorage.getItem('adminToken'),
    adminUser: localStorage.getItem('adminUser')
  });
  
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminUser');
  localStorage.removeItem('rememberedEmail');
  
  console.log('Tokens after logout:', {
    adminToken: localStorage.getItem('adminToken'),
    adminUser: localStorage.getItem('adminUser')
  });
  console.log('Logout completed successfully');
};

// Set auth token in local storage
export const setAuthToken = (token, user) => {
  localStorage.setItem('adminToken', token);
  localStorage.setItem('adminUser', JSON.stringify(user));
};

// Function to add auth header to API requests
export const authHeaders = () => {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};