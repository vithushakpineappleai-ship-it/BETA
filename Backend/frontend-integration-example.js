// Example of how to integrate the contact form with the backend API
// This would be implemented in the PineappleAI website's Contact.js component

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Function to submit contact form data to backend
export const submitContactForm = async (contactData) => {
  try {
    // Format the data to match backend expectations
    const formattedData = {
      name: contactData.name.trim(),
      email: contactData.email.toLowerCase().trim(),
      phone: contactData.phone ? contactData.phone.trim() : undefined,
      service: contactData.service.trim(),
      message: contactData.message.trim()
    };

    const response = await fetch(`${API_BASE_URL}/contacts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formattedData)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Failed to submit contact form');
    }

    return {
      success: true,
      data: result.data,
      message: result.message
    };
  } catch (error) {
    console.error('Contact form submission error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Example usage in React component:
/*
const handleSubmit = async (e) => {
  e.preventDefault();
  
  // Validate form data first (using existing validation)
  const isValid = validateForm();
  if (!isValid) return;
  
  // Show loading state
  setLoading(true);
  setFormError('');
  
  try {
    const result = await submitContactForm(formData);
    
    if (result.success) {
      // Show success message
      setShowSuccess(true);
      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: '',
        countryCode: '+94',
        service: '',
        message: ''
      });
    } else {
      // Show error message
      setFormError(result.error);
    }
  } catch (error) {
    setFormError('An unexpected error occurred. Please try again.');
  } finally {
    setLoading(false);
  }
};
*/

// Admin panel integration example:
export const fetchContacts = async (token, params = {}) => {
  try {
    const queryParams = new URLSearchParams({
      page: params.page || 1,
      limit: params.limit || 10,
      ...(params.status && { status: params.status }),
      ...(params.search && { search: params.search })
    });

    const response = await fetch(`${API_BASE_URL}/contacts?${queryParams}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Failed to fetch contacts');
    }

    return {
      success: true,
      data: result.data
    };
  } catch (error) {
    console.error('Fetch contacts error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

export const updateContactStatus = async (token, contactId, status) => {
  try {
    const response = await fetch(`${API_BASE_URL}/contacts/${contactId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Failed to update contact');
    }

    return {
      success: true,
      data: result.data
    };
  } catch (error) {
    console.error('Update contact error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

export const deleteContact = async (token, contactId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/contacts/${contactId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Failed to delete contact');
    }

    return {
      success: true,
      message: result.message
    };
  } catch (error) {
    console.error('Delete contact error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};