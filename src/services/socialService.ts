/**
 * Social Media Service
 * Handles all social media platform connections and operations
 */
import api, { extractData, handleApiError } from './api';

export interface SocialPlatform {
  id: number;
  name: string;
  slug: string;
  url: string;
  icon_url?: string;
  status: string;
  supports_video: boolean;
  supports_image: boolean;
  supports_text: boolean;
}

export interface SocialAccount {
  id: number;
  platform: string;
  username: string;
  display_name: string;
  profile_picture?: string;
  follower_count: number;
  following_count: number;
  is_active: boolean;
  is_verified?: boolean;
  last_synced_at?: string;
  token_expires_at?: string;
  scopes?: string[];
}

export interface ConnectedAccount {
  id: number;
  social_accounts_id: number;
  customer_id: number;
  identifier: string;
  username: string;
  display_name?: string;
  profile_picture?: string;
  follower_count: number;
  following_count: number;
  is_active: boolean;
  last_synced_at?: string;
  platform_data?: any;
  socialAccount?: {
    id: number;
    name: string;
    slug: string;
    url: string;
    status: string;
  };
}

export interface AuthUrlResponse {
  auth_url: string;
  platform: string;
}

export interface CallbackData {
  code: string;
  state: string;
}

const socialService = {
  /**
   * Get all available social platforms
   */
  async getAllPlatforms(): Promise<SocialPlatform[]> {
    try {
      const response = await api.get('/v1/customerBackOffice/social/platforms');
      return extractData<SocialPlatform[]>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Get authorization URL for a social platform
   */
  async getAuthUrl(platform: string): Promise<AuthUrlResponse> {
    try {
      const response = await api.get(`/v1/customerBackOffice/social/${platform}/auth-url`);
      return extractData<AuthUrlResponse>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Handle OAuth callback for a social platform
   */
  async handleCallback(platform: string, data: CallbackData): Promise<SocialAccount> {
    try {
      const response = await api.post(`/v1/customerBackOffice/social/${platform}/callback`, data);
      return extractData<SocialAccount>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Get all connected social accounts
   * Note: This endpoint needs to be created in backend
   */
  async getConnectedAccounts(): Promise<ConnectedAccount[]> {
    try {
      // This endpoint doesn't exist yet in the backend
      // You'll need to create it or fetch from posts data
      const response = await api.get('/v1/customerBackOffice/social/accounts');
      return extractData<ConnectedAccount[]>(response);
    } catch (error) {
      // Return empty array if endpoint doesn't exist
      console.warn('Connected accounts endpoint not available:', handleApiError(error));
      return [];
    }
  },

  /**
   * Disconnect a social account
   * Note: This endpoint needs to be created in backend
   */
  async disconnectAccount(accountId: number): Promise<void> {
    try {
      await api.delete(`/v1/customerBackOffice/social/accounts/${accountId}`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Sync account data with platform
   * Note: This endpoint needs to be created in backend
   */
  async syncAccount(accountId: number): Promise<SocialAccount> {
    try {
      const response = await api.post(`/v1/customerBackOffice/social/accounts/${accountId}/sync`);
      return extractData<SocialAccount>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};

export default socialService;

