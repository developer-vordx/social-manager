import React, { createContext, useContext, ReactNode } from "react";
import axios from "axios";

interface SocialConnectionContextType {
  connectSocial: (platformId: string) => Promise<void>;
  disconnectSocial: (platformId: string) => Promise<void>;
  syncSocial: (platformId: string) => Promise<any>;
}

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// 🔑 Add Bearer token from localStorage (or AuthProvider if you store it there)
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); // adjust key name if needed
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const SocialConnectionContext = createContext<SocialConnectionContextType | undefined>(undefined);

export const SocialProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const connectSocial = async (platformId: string) => {
    try {
      const response = await API.get(`v1/social/${platformId}/auth-url`);
      const authUrl = response.data.data.auth_url;
      if (authUrl) {
        window.location.href = authUrl;
      } else {
        throw new Error(`No auth URL returned for ${platformId}`);
      }
    } catch (error) {
      console.error(`Error fetching ${platformId} auth URL:`, error);
      throw error;
    }
  };

  const disconnectSocial = async (platformId: string) => {
    try {
      await API.delete(`v1/social/${platformId}/disconnect`);
      localStorage.removeItem(`${platformId}Data`);
    } catch (error) {
      console.error(`Error disconnecting ${platformId}:`, error);
      throw error;
    }
  };

  const syncSocial = async (platformId: string) => {
    try {
      const response = await API.post(`v1/social/${platformId}/sync`);
      const updatedData = response.data.data;
      if (updatedData) {
        localStorage.setItem(`${platformId}Data`, JSON.stringify(updatedData));
      }
      return updatedData;
    } catch (error) {
      console.error(`Error syncing ${platformId}:`, error);
      throw error;
    }
  };

  return (
    <SocialConnectionContext.Provider value={{ connectSocial, disconnectSocial, syncSocial }}>
      {children}
    </SocialConnectionContext.Provider>
  );
};

// Hook for easy usage
export const useSocialConnection = () => {
  const context = useContext(SocialConnectionContext);
  if (!context) {
    throw new Error("useSocialConnection must be used within SocialProvider");
  }
  return context;
};