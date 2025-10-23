/**
 * Authentication Service
 * Handles all authentication-related API calls
 */
import api, { extractData, handleApiError } from './api';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  name: string;
  email: string;
  phone?: string;
  password: string;
  password_confirmation: string;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  status: boolean;
  email_verified_at?: string;
  last_login?: string;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  token: string;
  customer: AuthUser;
  message?: string;
}

export interface UpdateProfileData {
  name?: string;
  email?: string;
  phone?: string;
  avatar?: File;
}

export interface UpdatePasswordData {
  current_password: string;
  password: string;
  password_confirmation: string;
}

const authService = {
  /**
   * Login with email and password
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await api.post('/v1/login', credentials);
      return extractData<AuthResponse>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Register new customer
   */
  async signup(data: SignupData): Promise<AuthResponse> {
    try {
      const response = await api.post('/v1/signup', data);
      return extractData<AuthResponse>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Get authenticated user details
   */
  async getAuthUser(): Promise<AuthUser> {
    try {
      const response = await api.get('/v1/customerBackOffice/authenticate');
      return extractData<AuthUser>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Logout
   */
  async logout(): Promise<void> {
    try {
      await api.post('/v1/customerBackOffice/logout');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch (error) {
      // Still clear local storage even if API call fails
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Update profile
   */
  async updateProfile(data: UpdateProfileData): Promise<AuthUser> {
    try {
      const formData = new FormData();
      if (data.name) formData.append('name', data.name);
      if (data.email) formData.append('email', data.email);
      if (data.phone) formData.append('phone', data.phone);
      if (data.avatar) formData.append('avatar', data.avatar);

      const response = await api.post('/v1/customerBackOffice/update-profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return extractData<AuthUser>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Update password
   */
  async updatePassword(data: UpdatePasswordData): Promise<void> {
    try {
      await api.post('/v1/customerBackOffice/update-password', data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Forgot password
   */
  async forgotPassword(email: string): Promise<{ message: string }> {
    try {
      const response = await api.post('/v1/forgot-password', { email });
      return extractData(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Set new password (after reset)
   */
  async setPassword(data: { token: string; email: string; password: string; password_confirmation: string }): Promise<void> {
    try {
      await api.post('/v1/set-password', data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Verify email
   */
  async verifyEmail(data: { email: string; token: string }): Promise<void> {
    try {
      await api.post('/v1/verify-email', data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Social Login Redirect URLs
  googleRedirect: () => `${api.defaults.baseURL}v1/google`,
  facebookRedirect: () => `${api.defaults.baseURL}v1/facebook`,
  xRedirect: () => `${api.defaults.baseURL}v1/x`,
  linkedinRedirect: () => `${api.defaults.baseURL}v1/linkedin`,
  tiktokRedirect: () => `${api.defaults.baseURL}v1/tiktok`,
};

export default authService;

