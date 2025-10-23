/**
 * Notification Service
 * Handles notification-related API calls
 */
import api, { extractData, handleApiError } from './api';

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'post' | 'engagement' | 'team' | 'system';
  data: {
    title: string;
    message: string;
    actionUrl?: string;
    actionLabel?: string;
    platform?: string;
    avatar?: string;
  };
  read_at?: string;
  created_at: string;
}

export interface NotificationsResponse {
  notifications: Notification[];
  pagination: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  unread_count: number;
}

const notificationService = {
  /**
   * Get all notifications
   */
  async getNotifications(params?: { page?: number; per_page?: number; unread_only?: boolean }): Promise<NotificationsResponse> {
    try {
      const response = await api.get('/v1/customerBackOffice/notifications', { params });
      return extractData<NotificationsResponse>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string): Promise<void> {
    try {
      await api.post(`/v1/customerBackOffice/notifications/${notificationId}/read`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<void> {
    try {
      await api.post('/v1/customerBackOffice/notifications/all/read');
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Delete a notification
   */
  async deleteNotification(notificationId: string): Promise<void> {
    try {
      await api.delete(`/v1/customerBackOffice/notifications/${notificationId}`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Clear all notifications
   */
  async clearAll(): Promise<void> {
    try {
      await api.delete('/v1/customerBackOffice/notifications/all');
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};

export default notificationService;

