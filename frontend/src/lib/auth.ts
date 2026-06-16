/**
 * Mock auth — Owner/Admin demo accounts (handoff §3.1 + task: "mock auth").
 *
 * The signed-in user is persisted in a cookie so middleware.ts can guard routes
 * on the server edge, and mirrored to localStorage for instant client reads.
 * Swap DEMO_ACCOUNTS + AuthProvider.login() for a real NestJS call later;
 * the cookie/guard contract stays the same.
 */

export const AUTH_COOKIE = 'centerize_auth';

export type Role = 'Owner' | 'Admin';

export interface AuthUser {
  email: string;
  role: Role;
  /** Thai display label for the role. */
  label: string;
}

interface DemoAccount {
  pass: string;
  role: Role;
  label: string;
}

export const DEMO_ACCOUNTS: Record<string, DemoAccount> = {
  'owner@centerize.app': { pass: 'password123', role: 'Owner', label: 'เจ้าของ' },
  'admin@centerize.app': { pass: 'password123', role: 'Admin', label: 'ผู้ดูแลระบบ' },
};

/** Validate credentials against the mock accounts; null when they don't match. */
export function authenticate(email: string, password: string): AuthUser | null {
  const account = DEMO_ACCOUNTS[email.trim().toLowerCase()];
  if (!account || account.pass !== password) return null;
  return { email: email.trim().toLowerCase(), role: account.role, label: account.label };
}
