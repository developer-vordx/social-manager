import api, { extractData, handleApiError } from './api';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  timezone?: string;
  created_at: string;
  updated_at: string;
}

export interface UpdateProfileData {
  name?: string;
  phone?: string;
  company?: string;
  timezone?: string;
}

export interface UpdatePasswordData {
  current_password: string;
  new_password: string;
  new_password_confirmation: string;
}

const settingsService = {
  /**
   * Get current user profile
   */
  async getProfile(): Promise<UserProfile> {
    try {
      const response = await api.get('/v1/customerBackOffice/authenticate');
      return extractData<UserProfile>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Update user profile
   */
  async updateProfile(data: UpdateProfileData): Promise<UserProfile> {
    try {
      const response = await api.post('/v1/customerBackOffice/update-profile', data);
      return extractData<UserProfile>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Update password
   */
  async updatePassword(data: UpdatePasswordData): Promise<{ message: string }> {
    try {
      const response = await api.post('/v1/customerBackOffice/update-password', data);
      return extractData<{ message: string }>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};

export default settingsService;

