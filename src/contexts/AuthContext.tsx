import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi } from '../api/auth';
import { User, Session, LoginRequest, RegisterRequest, ApiError } from '../types/api.types';
import { hasSession } from '../api/client';
import { DEMO_MODE } from '../api/demoData';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadSession = async () => {
    try {
      const hasStoredSession = await hasSession();
      if (!hasStoredSession) {
        setUser(null);
        return;
      }

      const session = await authApi.getSession();
      if (session?.user) {
        setUser(session.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Error loading session:', error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSession();
  }, []);

  const login = async (credentials: LoginRequest) => {
    try {
      const session = await authApi.login(credentials);
      if (DEMO_MODE) {
        await authApi.setDemoLoggedIn();
      }
      setUser(session.user);
    } catch (error) {
      throw error as ApiError;
    }
  };

  const register = async (data: RegisterRequest) => {
    try {
      const session = await authApi.register(data);
      if (DEMO_MODE) {
        await authApi.setDemoLoggedIn();
      }
      setUser(session.user);
    } catch (error) {
      throw error as ApiError;
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
    }
  };

  const refreshSession = async () => {
    await loadSession();
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
