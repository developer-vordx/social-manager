import React, { createContext, useContext, ReactNode } from "react";
import axios from "axios";

interface SocialConnectionContextType {
  connectSocial: (platformId: string) => Promise<void>;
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
      const data = response.data.data.auth_url;
      if (data) {
        window.location.href = response.data.data.auth_url;
      }
    } catch (error) {
      console.error("Error fetching social auth URL:", error);
    }
  };

  return (
    <SocialConnectionContext.Provider value={{ connectSocial }}>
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