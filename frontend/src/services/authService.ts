import apiClient from './api';
import { AuthResponse, LoginCredentials, RegisterCredentials, User } from '../types/auth';
import { MOCK_USER } from './mockData';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>('/api/auth/login', credentials);
      const data = response.data;
      if (data.access_token) {
        localStorage.setItem('codereview_token', data.access_token);
        localStorage.setItem('codereview_user', JSON.stringify(data.user));
      }
      return data;
    } catch (error) {
      console.warn('Backend API unavailable or error occurred. Using mock login credentials fallback.', error);
      
      const mockResponse: AuthResponse = {
        access_token: 'mock_jwt_token_devops_' + Date.now(),
        token_type: 'bearer',
        user: {
          id: 'usr-101',
          name: credentials.email.split('@')[0] || 'DevOps Developer',
          email: credentials.email,
          role: 'Software Engineer',
        },
      };

      localStorage.setItem('codereview_token', mockResponse.access_token);
      localStorage.setItem('codereview_user', JSON.stringify(mockResponse.user));
      return mockResponse;
    }
  },

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>('/api/auth/register', {
        name: credentials.name,
        email: credentials.email,
        password: credentials.password,
      });
      const data = response.data;
      if (data.access_token) {
        localStorage.setItem('codereview_token', data.access_token);
        localStorage.setItem('codereview_user', JSON.stringify(data.user));
      }
      return data;
    } catch (error) {
      console.warn('Backend API unavailable. Using mock register fallback.', error);

      const mockResponse: AuthResponse = {
        access_token: 'mock_jwt_token_devops_' + Date.now(),
        token_type: 'bearer',
        user: {
          id: 'usr-' + Math.floor(Math.random() * 1000),
          name: credentials.name,
          email: credentials.email,
          role: 'Developer',
        },
      };

      localStorage.setItem('codereview_token', mockResponse.access_token);
      localStorage.setItem('codereview_user', JSON.stringify(mockResponse.user));
      return mockResponse;
    }
  },

  getCurrentUser(): User | null {
    const savedUser = localStorage.getItem('codereview_user');
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch {
        return MOCK_USER;
      }
    }
    const token = localStorage.getItem('codereview_token');
    return token ? MOCK_USER : null;
  },

  logout(): void {
    localStorage.removeItem('codereview_token');
    localStorage.removeItem('codereview_user');
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('codereview_token');
  },
};
