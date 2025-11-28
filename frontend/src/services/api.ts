import axios from 'axios';
import type { AuthResponse, MessageResponse, LoginCredentials, RegisterCredentials } from '../types';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Include cookies in requests
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors (unauthorized) - redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only redirect on 401 if it's not a message API call (to avoid logout while typing)
    // Message API errors should be handled gracefully
    if (error.response?.status === 401) {
      const isMessageAPI = error.config?.url?.includes('/messages');
      
      if (!isMessageAPI) {
        // Only logout for auth-related 401s
        localStorage.removeItem('token');
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
      // For message API 401s, just reject the promise so components can handle it
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', credentials);
    return response.data;
  },

  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
  },
};

export const messageAPI = {
  sendMessage: async (receiverId: string, message: string): Promise<MessageResponse> => {
    const response = await api.post<MessageResponse>('/messages/send', {
      receiverId,
      message,
    });
    return response.data;
  },

  getConversation: async (receiverId: string): Promise<MessageResponse> => {
    const response = await api.get<MessageResponse>(`/messages/get/${receiverId}`);
    return response.data;
  },
};

export default api;

