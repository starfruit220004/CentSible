import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { API_URL } from '../constants/config';

interface User {
  id: number;
  username: string;
  email: string;
  profile_picture?: string | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isGuest: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
  continueAsGuest: () => void;
  apiFetch: (endpoint: string, options?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Simple memory fallback if AsyncStorage fails
const memoryStorage: Record<string, string> = {};

const safeStorage = {
  getItem: async (key: string) => {
    try {
      return await AsyncStorage.getItem(key);
    } catch (e) {
      console.warn(`AsyncStorage.getItem failed for ${key}:`, e);
      return memoryStorage[key] || null;
    }
  },
  setItem: async (key: string, value: string) => {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (e) {
      console.warn(`AsyncStorage.setItem failed for ${key}:`, e);
      memoryStorage[key] = value;
    }
  },
  removeItem: async (key: string) => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (e) {
      console.warn(`AsyncStorage.removeItem failed for ${key}:`, e);
      delete memoryStorage[key];
    }
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    const loadToken = async () => {
      const saved = await safeStorage.getItem('token');
      const savedUser = await safeStorage.getItem('user');
      if (saved) setToken(saved);
      if (savedUser) setUser(savedUser ? JSON.parse(savedUser) : null);
    };
    loadToken();
  }, []);

  const isAuthenticated = !!token;

  // FIX: read token from storage as fallback in case state is still null
  const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
    const currentToken = token || await safeStorage.getItem('token');
    console.log('TOKEN:', currentToken);
    const headers = {
      'Content-Type': 'application/json',
      ...(currentToken ? { 'Authorization': `Bearer ${currentToken}` } : {}),
      ...options.headers,
    };
    return fetch(`${API_URL}${endpoint}`, { ...options, headers });
  };

  const login = async (username: string, password: string) => {
    const res = await fetch(`${API_URL}/auth/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    console.log('Login response user:', data.user);
    if (!res.ok) throw new Error(data.error || data.detail || 'Login failed');
    setUser(data.user);
    setToken(data.access);
    setIsGuest(false);
    await safeStorage.setItem('token', data.access);
    await safeStorage.setItem('user', JSON.stringify(data.user));
  };

  const register = async (username: string, email: string, password: string) => {
    const res = await fetch(`${API_URL}/auth/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      // Handle Django's potential field-specific error dictionaries
      const errorMsg = data.error || data.detail || (typeof data === 'object' ? Object.values(data).flat()[0] : 'Registration failed');
      throw new Error(String(errorMsg));
    }
    setUser(data.user);
    setToken(data.access);
    setIsGuest(false);
    await safeStorage.setItem('token', data.access);
    await safeStorage.setItem('user', JSON.stringify(data.user));
  };

  const updateProfile = async (updateData: Partial<User>) => {
    const res = await apiFetch('/auth/profile/', {
      method: 'PATCH',
      body: JSON.stringify(updateData),
    });
    const data = await res.json();
    if (!res.ok) {
      const errorMsg = data.error || data.detail || (typeof data === 'object' ? Object.values(data).flat()[0] : 'Update failed');
      throw new Error(String(errorMsg));
    }

    const updatedUser = { ...user, ...data } as User;
    setUser(updatedUser);
    await safeStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const logout = async () => {
    setUser(null);
    setToken(null);
    setIsGuest(false);
    await safeStorage.removeItem('token');
    await safeStorage.removeItem('user');
  };

  const continueAsGuest = () => {
    setIsGuest(true);
  };

  return (
    <AuthContext.Provider value={{
      user, token, isGuest, isAuthenticated,
      login, register, updateProfile, logout, continueAsGuest, apiFetch,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};