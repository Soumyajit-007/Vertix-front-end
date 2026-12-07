'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch, getAccessToken, setAccessToken, type User } from './api';

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  signIn(email: string, password: string): Promise<User>;
  signUp(input: { name: string; email: string; phone: string; password: string }): Promise<User>;
  signOut(): Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
let restoreSessionRequest: Promise<{ data: { user: User; accessToken: string } }> | null = null;

function restoreSession() {
  if (!restoreSessionRequest) {
    restoreSessionRequest = apiFetch<{ data: { user: User; accessToken: string } }>(
      '/auth/refresh-token', { method: 'POST' }, false,
    ).finally(() => { restoreSessionRequest = null; });
  }
  return restoreSessionRequest;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const acceptSession = useCallback((payload: { data: { user: User; accessToken: string } }) => {
    setAccessToken(payload.data.accessToken);
    setUser(payload.data.user);
    return payload.data.user;
  }, []);

  useEffect(() => {
    let alive = true;
    const restore = async () => {
      try {
        if (getAccessToken()) {
          const result = await apiFetch<{ data: { user: User } }>('/auth/me');
          if (alive) setUser(result.data.user);
        } else {
          const result = await restoreSession();
          if (alive) acceptSession(result);
        }
      } catch {
        setAccessToken(null);
        if (alive) setUser(null);
      } finally {
        if (alive) setLoading(false);
      }
    };
    void restore();
    return () => { alive = false; };
  }, [acceptSession]);

  useEffect(() => {
    const expireSession = () => setUser(null);
    window.addEventListener('vertix:auth-expired', expireSession);
    return () => window.removeEventListener('vertix:auth-expired', expireSession);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await apiFetch<{ data: { user: User; accessToken: string } }>(
      '/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }, false,
    );
    return acceptSession(result);
  }, [acceptSession]);

  const signUp = useCallback(async (input: { name: string; email: string; phone: string; password: string }) => {
    const result = await apiFetch<{ data: { user: User; accessToken: string } }>(
      '/auth/register', { method: 'POST', body: JSON.stringify(input) }, false,
    );
    return acceptSession(result);
  }, [acceptSession]);

  const signOut = useCallback(async () => {
    try { await apiFetch('/auth/logout', { method: 'POST' }, false); }
    finally { setAccessToken(null); setUser(null); }
  }, []);

  const value = useMemo(() => ({ user, loading, signIn, signUp, signOut }), [user, loading, signIn, signUp, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
