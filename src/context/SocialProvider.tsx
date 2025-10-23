import React, { createContext, useContext, ReactNode } from "react";
import socialService from "../services/socialService";

interface SocialConnectionContextType {
  connectSocial: (platformId: string) => Promise<void>;
  disconnectSocial: (platformId: string) => Promise<void>;
  syncSocial: (platformId: string) => Promise<any>;
}

const SocialConnectionContext = createContext<SocialConnectionContextType | undefined>(undefined);

export const SocialProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const connectSocial = async (platformId: string) => {
    try {
      const response = await socialService.getAuthUrl(platformId);
      if (response.auth_url) {
        window.location.href = response.auth_url;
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
      await socialService.disconnectAccount(parseInt(platformId));
      localStorage.removeItem(`${platformId}Data`);
    } catch (error) {
      console.error(`Error disconnecting ${platformId}:`, error);
      // Still remove from localStorage even if API call fails
      localStorage.removeItem(`${platformId}Data`);
      throw error;
    }
  };

  const syncSocial = async (platformId: string) => {
    try {
      const updatedData = await socialService.syncAccount(parseInt(platformId));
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