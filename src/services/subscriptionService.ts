/**
 * Subscription Service
 * Handles subscription and billing-related API calls
 */
import api, { extractData, handleApiError } from './api';

export interface Plan {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  type: 'month' | 'year';
  duration: number;
  is_active: boolean;
  priority_support: boolean;
  custom_branding: boolean;
  api_access: boolean;
  max_accounts_per_platform: number;
  max_posts_per_month: number;
  max_file_size_mb: number;
  analytics_retention_days: number;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionInfo {
  plan_name: string;
  plan_description: string;
  price: number;
  type: 'month' | 'year';
  max_posts_per_month: number;
  posts_this_month: number;
  posts_remaining: number;
  max_file_size_mb: number;
  api_access: boolean;
  priority_support: boolean;
  custom_branding: boolean;
  max_accounts_per_platform: number;
  analytics_retention_days: number;
  starts_at: string;
  ends_at?: string;
  is_active: boolean;
  days_until_expiry: number;
}

const subscriptionService = {
  /**
   * Get current subscription information
   */
  async getSubscriptionInfo(): Promise<SubscriptionInfo> {
    try {
      const response = await api.get('/v1/customerBackOffice/posts/subscription/info');
      const data = extractData<{ subscription: SubscriptionInfo }>(response);
      return data.subscription;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Get all available plans
   */
  async getAvailablePlans(): Promise<Plan[]> {
    try {
      const response = await api.get('/v1/plans');
      return extractData<Plan[]>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Subscribe to a plan
   * Note: This endpoint needs to be created in backend
   */
  async subscribeToPlan(planId: number): Promise<{ message: string }> {
    try {
      const response = await api.post('/v1/customerBackOffice/subscription/subscribe', { plan_id: planId });
      return extractData(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Cancel subscription
   * Note: This endpoint needs to be created in backend
   */
  async cancelSubscription(): Promise<{ message: string }> {
    try {
      const response = await api.post('/v1/customerBackOffice/subscription/cancel');
      return extractData(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Get billing history
   * Note: This endpoint needs to be created in backend
   */
  async getBillingHistory(): Promise<any[]> {
    try {
      const response = await api.get('/v1/customerBackOffice/billing/history');
      return extractData(response);
    } catch (error) {
      console.warn('Billing history endpoint not available:', handleApiError(error));
      return [];
    }
  },
};

export default subscriptionService;

