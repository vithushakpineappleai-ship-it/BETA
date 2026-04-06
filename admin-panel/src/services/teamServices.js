import axios from "axios";
import { getToken } from "../utils/auth";
import { API_BASE_URL } from "../config/api";

const API = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Accept': 'application/json'
  }
});

// Add token to all requests
API.interceptors.request.use((config) => {
  const token = getToken();
  console.log('Team API Request:', { endpoint: config.url, hasToken: !!token });
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  console.error('Request interceptor error:', error);
  return Promise.reject(error);
});

// Add response error logging
API.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Response Error:', {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
      message: error.response?.data?.message || error.message
    });
    return Promise.reject(error);
  }
);

/* CREATE */
export const createTeamMember = (data) => {
  const formData = new FormData();
  formData.append('emName', data.name || '');
  formData.append('position', data.position || '');
  formData.append('linkedinUrl', data.linkedin || '');
  formData.append('description', data.description || '');
  if (data.file) {
    formData.append('image', data.file);
  }
  console.log('Sending FormData:', { name: data.name, position: data.position, hasFile: !!data.file });
  return API.post("/team", formData);
};

/* GET ALL */
export const getAllTeamMembers = () =>
  API.get("/team");

/* DELETE */
export const deleteTeamMember = (id) =>
  API.delete(`/team/${id}`);

/* UPDATE */
export const updateTeamMember = (id, data) => {
  const formData = new FormData();
  if (data.name) formData.append('emName', data.name);
  if (data.position) formData.append('position', data.position);
  if (data.linkedin) formData.append('linkedinUrl', data.linkedin);
  if (data.description) formData.append('description', data.description);
  if (data.file) {
    formData.append('image', data.file);
  }
  return API.put(`/team/${id}`, formData);
};
