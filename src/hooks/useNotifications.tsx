import { useState, createContext, useContext, ReactNode, useEffect } from 'react';
import { notificationService } from '../services';
import type { Notification as BackendNotification } from '../services/notificationService';

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  actionLabel?: string;
  avatar?: string;
  platform?: string;
  data?: any;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  clearAll: () => void;
  refreshNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Load notifications from backend
  const loadNotifications = async () => {
    // Prevent loading if already loading
    if (loading) return;
    
    try {
      setLoading(true);
      console.log('🔔 [NotificationProvider] Loading notifications from API...');
      
      const data = await notificationService.getNotifications();
      
      console.log('🔔 [NotificationProvider] Loaded notifications:', data);
      
      // Transform backend notifications to frontend format
      const transformedNotifications: Notification[] = (data.notifications || []).map((notif: BackendNotification) => ({
        id: notif.id,
        type: notif.type || 'info',
        title: notif.data?.title || 'Notification',
        message: notif.data?.message || '',
        timestamp: new Date(notif.created_at),
        read: !!notif.read_at,
        actionUrl: notif.data?.action_url,
        actionLabel: notif.data?.action_label,
        platform: notif.data?.platform,
        data: notif.data,
      }));
      
      setNotifications(transformedNotifications);
      setUnreadCount(data.unread_count || 0);
    } catch (error: any) {
      console.error('🔔 [NotificationProvider] Failed to load notifications:', error);
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  };

  // Load notifications on mount
  useEffect(() => {
    let isMounted = true;
    
    const load = async () => {
      if (isMounted) {
        await loadNotifications();
      }
    };
    
    load();
    
    return () => {
      isMounted = false;
    };
  }, []); // Only load once on mount
  
  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      read: false,
    };
    setNotifications(prev => [newNotification, ...prev]);
    setUnreadCount(prev => prev + 1);
  };
  
  const markAsRead = async (id: string) => {
    try {
      console.log('🔔 [NotificationProvider] Marking as read:', id);
      await notificationService.markAsRead(id);
      
      // Update local state
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('🔔 [NotificationProvider] Failed to mark as read:', error);
    }
  };
  
  const markAllAsRead = async () => {
    try {
      console.log('🔔 [NotificationProvider] Marking all as read');
      await notificationService.markAllAsRead();
      
      // Update local state
      setNotifications(prev => 
        prev.map(n => ({ ...n, read: true }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error('🔔 [NotificationProvider] Failed to mark all as read:', error);
    }
  };
  
  const deleteNotification = async (id: string) => {
    try {
      console.log('🔔 [NotificationProvider] Deleting notification:', id);
      await notificationService.deleteNotification(id);
      
      // Update local state
      setNotifications(prev => {
        const notification = prev.find(n => n.id === id);
        if (notification && !notification.read) {
          setUnreadCount(prevCount => Math.max(0, prevCount - 1));
        }
        return prev.filter(n => n.id !== id);
      });
    } catch (error) {
      console.error('🔔 [NotificationProvider] Failed to delete notification:', error);
    }
  };
  
  const clearAll = async () => {
    try {
      console.log('🔔 [NotificationProvider] Clearing all notifications');
      await notificationService.clearAll();
      
      // Update local state
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error('🔔 [NotificationProvider] Failed to clear all:', error);
    }
  };
  
  const refreshNotifications = () => {
    console.log('🔔 [NotificationProvider] Refreshing notifications...');
    loadNotifications();
  };
  
  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      addNotification,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      clearAll,
      refreshNotifications,
    }}>
      {children}
    </NotificationContext.Provider>
  );
};
