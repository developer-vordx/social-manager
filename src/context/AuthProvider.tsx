// src/context/AuthProvider.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import authService, { AuthUser } from "../services/authService";

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, phone: string, password: string, confirmPassword: string) => Promise<void>;
  logout: () => Promise<void>;
  googleLogin: () => void;
  facebookLogin: () => void;
  xLogin: () => void;
  linkedinLogin: () => void;
  tiktokLogin: () => void;
  setUserFromToken: (userData: AuthUser) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Initialize user from localStorage
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("token");
      const userData = localStorage.getItem("user");

      if (token && userData) {
        try {
          setUser(JSON.parse(userData));
          // Optionally refresh user data from API
          // await refreshUser();
        } catch (error) {
          console.error('Error parsing user data:', error);
          localStorage.removeItem("token");
          localStorage.removeItem("user");
        }
      }

      setLoading(false);
    };

    initAuth();
  }, []);

  /**
   * Login with email and password
   */
  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      const response = await authService.login({ email, password });

      localStorage.setItem("token", response.token);
      localStorage.setItem("user", JSON.stringify(response.customer));
      setUser(response.customer);

      console.log("Login successful. Redirecting to dashboard...");
      navigate("/dashboard");
    } catch (error: any) {
      console.error("Login failed:", error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Sign up new customer
   */
  const signup = async (
    name: string,
    email: string,
    phone: string,
    password: string,
    confirmPassword: string
  ) => {
    try {
      setLoading(true);
      const response = await authService.signup({
        name,
        email,
        phone,
        password,
        password_confirmation: confirmPassword,
      });

      localStorage.setItem("token", response.token);
      localStorage.setItem("user", JSON.stringify(response.customer));
      setUser(response.customer);

      console.log("Signup successful. Redirecting to dashboard...");
      navigate("/dashboard");
    } catch (error: any) {
      console.error("Signup failed:", error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Logout
   */
  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      navigate("/auth/login");
    }
  };

  /**
   * Social OAuth login methods
   */
  const googleLogin = () => {
    window.location.href = authService.googleRedirect();
  };

  const facebookLogin = () => {
    window.location.href = authService.facebookRedirect();
  };

  const xLogin = () => {
    window.location.href = authService.xRedirect();
  };

  const linkedinLogin = () => {
    window.location.href = authService.linkedinRedirect();
  };

  const tiktokLogin = () => {
    window.location.href = authService.tiktokRedirect();
  };

  /**
   * Set user from token (used in OAuth callbacks)
   */
  const setUserFromToken = (userData: AuthUser) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  /**
   * Refresh user data from API
   */
  const refreshUser = async () => {
    try {
      const userData = await authService.getAuthUser();
      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));
    } catch (error) {
      console.error('Failed to refresh user:', error);
      // If refresh fails, clear auth state
      setUser(null);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        signup,
        logout,
        googleLogin,
        facebookLogin,
        xLogin,
        linkedinLogin,
        tiktokLogin,
        setUserFromToken,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export { AuthContext };
