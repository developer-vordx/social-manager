/**
 * Analytics Service
 * Handles analytics and reporting API calls
 */
import api, { extractData, handleApiError } from './api';

export interface AnalyticsOverview {
  total_posts: number;
  published_posts: number;
  total_reach: number;
  total_followers: number;
  total_likes: number;
  total_comments: number;
  total_shares: number;
  total_engagement: number;
  engagement_rate: number;
  connected_accounts: number;
  average_engagement_rate: number;
  period_days: number;
}

export interface PlatformAnalytics {
  platform: string;
  posts_count: number;
  reach: number;
  likes: number;
  comments: number;
  shares: number;
  engagement_rate: number;
}

export interface EngagementTrend {
  date: string;
  likes: number;
  comments: number;
  shares: number;
  reach: number;
}

const analyticsService = {
  /**
   * Get analytics overview
   */
  async getOverview(days: number = 30): Promise<AnalyticsOverview> {
    try {
      const response = await api.get('/v1/customerBackOffice/analytics/overview', {
        params: { days }
      });
      return extractData<AnalyticsOverview>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Get platform breakdown
   */
  async getPlatformBreakdown(days: number = 30): Promise<PlatformAnalytics[]> {
    try {
      const response = await api.get('/v1/customerBackOffice/analytics/platforms', {
        params: { days }
      });
      return extractData<PlatformAnalytics[]>(response);
    } catch (error) {
      console.warn('Platform analytics not available:', handleApiError(error));
      return [];
    }
  },

  /**
   * Get engagement trends
   */
  async getEngagementTrends(days: number = 30): Promise<EngagementTrend[]> {
    try {
      const response = await api.get('/v1/customerBackOffice/analytics/engagement-trends', {
        params: { days }
      });
      return extractData<EngagementTrend[]>(response);
    } catch (error) {
      console.warn('Engagement trends not available:', handleApiError(error));
      return [];
    }
  },
};

export default analyticsService;

