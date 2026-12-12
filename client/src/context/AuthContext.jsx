import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import authApi from '../services/authApi';
import { tokenStore } from '../services/api';

export const AuthContext = createContext(null);

// The refresh cookie is httpOnly, so the browser cannot see it. This small
// marker says "this browser signed in before" and keeps anonymous visits from
// asking the API for a session they never had.
const SESSION_KEY = 'kitc_session';
const sessionStore = {
  get: () => {
    try {
      return localStorage.getItem(SESSION_KEY) === '1';
    } catch {
      return false;
    }
  },
  set: (on) => {
    try {
      if (on) localStorage.setItem(SESSION_KEY, '1');
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      /* storage blocked */
    }
  },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => tokenStore.get());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    const bootstrap = async () => {
      try {
        if (tokenStore.get()) {
          const res = await authApi.me();
          if (alive) {
            setUser(res.data.user);
            setToken(tokenStore.get());
          }
        } else if (sessionStore.get()) {
          const res = await authApi.refresh();
          if (alive) {
            tokenStore.set(res.data.accessToken);
            setToken(res.data.accessToken);
            setUser(res.data.user);
          }
        }
      } catch {
        tokenStore.clear();
        sessionStore.set(false);
        if (alive) {
          setUser(null);
          setToken(null);
        }
      } finally {
        if (alive) setLoading(false);
      }
    };

    bootstrap();

    const onUnauthorized = () => {
      tokenStore.clear();
      sessionStore.set(false);
      setUser(null);
      setToken(null);
    };
    window.addEventListener('kitc:unauthorized', onUnauthorized);
    return () => {
      alive = false;
      window.removeEventListener('kitc:unauthorized', onUnauthorized);
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await authApi.login(credentials);
    tokenStore.set(res.data.accessToken);
    sessionStore.set(true);
    setToken(res.data.accessToken);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await authApi.register(payload);
    tokenStore.set(res.data.accessToken);
    sessionStore.set(true);
    setToken(res.data.accessToken);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      /* signing out locally anyway */
    }
    tokenStore.clear();
    sessionStore.set(false);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await authApi.me();
      setUser(res.data.user);
      return res.data.user;
    } catch {
      return null;
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      isJudge: user?.role === 'judge',
      isParticipant: user?.role === 'participant',
      login,
      register,
      logout,
      refreshUser,
      setUser,
    }),
    [user, token, loading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthContext;
