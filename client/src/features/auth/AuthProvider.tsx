import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User } from '../../lib/types';
import { tokenStorage } from './tokenStorage';
import * as authApi from './api';
import type { RegisterData, LoginData } from './api';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginData) => Promise<User>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Hydrate user state from stored token on mount
  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);

    const accessToken = tokenStorage.getAccess();
    if (!accessToken) {
      setIsLoading(false);
      return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
    }

    authApi
      .getMe()
      .then((me) => setUser(me))
      .catch(() => {
        tokenStorage.clear();
        setUser(null);
      })
      .finally(() => setIsLoading(false));

    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const login = useCallback(async (data: LoginData): Promise<User> => {
    const response = await authApi.login(data);
    tokenStorage.set(response.accessToken, response.refreshToken);
    setUser(response.user);
    return response.user;
  }, []);

  const register = useCallback(async (data: RegisterData) => {
    const response = await authApi.register(data);
    if (!response.accessToken || response.user?.role === 'PENDING_SELLER' || response.user?.status === 'PENDING') {
      throw new Error('PENDING_APPROVAL');
    }
    tokenStorage.set(response.accessToken, response.refreshToken);
    setUser(response.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore logout errors — clear local state regardless
    } finally {
      tokenStorage.clear();
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: user !== null,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
