'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export type UserRole = 'Writer' | 'Admin';

export interface AuthUser {
  email: string;
  name: string;
  role: UserRole;
  avatar: string;
  title: string;
}

interface AuthContextType {
  user: AuthUser | null;
  login: (email: string, pass: string) => boolean;
  logout: () => void;
  isLoading: boolean;
}

const DEMO_USERS: Record<string, AuthUser & { pass: string }> = {
  'writer@contentengine.com': {
    email: 'writer@contentengine.com',
    pass: 'writer123',
    name: 'Sarah Jenkins',
    role: 'Writer',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    title: 'Senior Tech Writer',
  },
  'admin@contentengine.com': {
    email: 'admin@contentengine.com',
    pass: 'admin123',
    name: 'Alex Rivera',
    role: 'Admin',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    title: 'Chief Editor & Solution Architect',
  },
};

const ADMIN_ONLY_ROUTES = ['/pending', '/published', '/domains', '/settings'];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const stored = localStorage.getItem('ce_auth_user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch (e) {
        localStorage.removeItem('ce_auth_user');
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (isLoading) return;

    if (!user && pathname !== '/login') {
      router.push('/login');
      return;
    }

    if (user && pathname === '/login') {
      router.push('/');
      return;
    }

    // Role-based protection: Writers cannot navigate to Admin routes
    if (user && user.role === 'Writer') {
      const isAdminRoute = ADMIN_ONLY_ROUTES.some(
        (route) => pathname === route || pathname.startsWith(`${route}/`)
      );
      if (isAdminRoute) {
        router.push('/');
      }
    }
  }, [user, isLoading, pathname, router]);

  const login = (email: string, pass: string): boolean => {
    const cleanEmail = email.trim().toLowerCase();
    const match = DEMO_USERS[cleanEmail];
    if (match && match.pass === pass) {
      const authUser: AuthUser = {
        email: match.email,
        name: match.name,
        role: match.role,
        avatar: match.avatar,
        title: match.title,
      };
      setUser(authUser);
      localStorage.setItem('ce_auth_user', JSON.stringify(authUser));
      router.push('/');
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('ce_auth_user');
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
