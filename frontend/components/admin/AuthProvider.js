'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import api, { refreshSession, setAccessToken, setUnauthorizedHandler } from '@/services/adminApi';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export default function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Restore session from the refresh cookie on first load
  useEffect(() => {
    let alive = true;
    refreshSession()
      .then((d) => alive && setAdmin(d.admin))
      .catch(() => alive && setAdmin(null))
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setAdmin(null);
      router.replace(`/admin/login?next=${encodeURIComponent(window.location.pathname)}`);
    });
  }, [router]);

  // Guard: send unauthenticated users to login
  useEffect(() => {
    if (!ready) return;
    const onLogin = pathname === '/admin/login';
    if (!admin && !onLogin) router.replace(`/admin/login?next=${encodeURIComponent(pathname)}`);
    if (admin && onLogin) router.replace('/admin');
  }, [ready, admin, pathname, router]);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setAccessToken(data.accessToken);
    setAdmin(data.admin);
    return data.admin;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setAccessToken(null);
      setAdmin(null);
      router.replace('/admin/login');
    }
  }, [router]);

  const can = useCallback((perm) => Boolean(admin?.permissions?.includes(perm)), [admin]);

  const value = useMemo(() => ({ admin, setAdmin, ready, login, logout, can }), [admin, ready, login, logout, can]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
