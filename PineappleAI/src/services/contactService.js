import { API_BASE_URL } from "../config/api";
// Contact service for PAI website - handles public contact form submissions
export const contactService = {
  // Submit contact form (public endpoint)
  async submitContact(formData) {
    try {
      const response = await fetch(`${API_BASE_URL}/contact-submissions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          service: formData.services,
          message: formData.message
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit contact form');
      }
      
      return data;
    } catch (error) {
      console.error('Contact submission error:', error);
      throw error;
    }
  }
};

export default contactService;
