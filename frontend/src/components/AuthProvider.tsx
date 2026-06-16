'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AUTH_COOKIE, authenticate, type AuthUser } from '@/lib/auth';

/**
 * Simple mock auth context (handoff §3.1). Holds the signed-in Owner/Admin user
 * and writes a cookie that middleware.ts reads to guard routes. localStorage is
 * the source of truth for the client after hydration.
 */

interface AuthContextValue {
  user: AuthUser | null;
  /** Returns true on success; caller handles the redirect. */
  login: (email: string, password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = 'centerize_user';

function writeCookie(user: AuthUser) {
  // 7 days; SameSite=Lax so it rides normal navigations the middleware sees.
  document.cookie = `${AUTH_COOKIE}=${encodeURIComponent(user.role)}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

function clearCookie() {
  document.cookie = `${AUTH_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);

  // Rehydrate from localStorage on mount.
  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      setUser(JSON.parse(raw) as AuthUser);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const login = useCallback((email: string, password: string) => {
    const authed = authenticate(email, password);
    if (!authed) return false;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(authed));
    writeCookie(authed);
    setUser(authed);
    return true;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    clearCookie();
    setUser(null);
    router.push('/login');
  }, [router]);

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}
