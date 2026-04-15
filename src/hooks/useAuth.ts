import { useState, useCallback, useEffect } from 'react';
import { useApi } from './useApi';

export interface UserData {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
}

export interface AuthContextType {
  user: UserData | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

export function useAuth() {
  const [user, setUser] = useState<UserData | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { request } = useApi();

  const fetchProfile = useCallback(async (authToken: string) => {
    try {
      const response = await fetch('/api/users/me', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setUser(data.data.user);
        return true;
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err);
    }

    setUser(null);
    setToken(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
    return false;
  }, []);

  // Load token from localStorage on mount
  useEffect(() => {
    let isMounted = true;

    async function loadSession() {
      if (typeof window === 'undefined') {
        if (isMounted) {
          setLoading(false);
        }
        return;
      }

      const savedToken = localStorage.getItem('token');
      if (!savedToken) {
        if (isMounted) {
          setLoading(false);
        }
        return;
      }

      if (isMounted) {
        setToken(savedToken);
      }

      await fetchProfile(savedToken);

      if (isMounted) {
        setLoading(false);
      }
    }

    loadSession();

    return () => {
      isMounted = false;
    };
  }, [fetchProfile]);

  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setLoading(true);
      setError(null);
      try {
        const response = await request<{ user: UserData; token: string }>(
          '/auth/login',
          {
            method: 'POST',
            body: { email, password },
          }
        );

        if (response.success && response.data) {
          const { user: userData, token: newToken } = response.data;
          setUser(userData);
          setToken(newToken);
          if (typeof window !== 'undefined') {
            localStorage.setItem('token', newToken);
          }
          return true;
        } else {
          setError(response.error || 'Login failed');
          return false;
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Login error';
        setError(message);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [request]
  );

  const register = useCallback(
    async (email: string, password: string, name: string): Promise<boolean> => {
      setLoading(true);
      setError(null);
      try {
        const response = await request<{ user: UserData; token: string }>(
          '/auth/register',
          {
            method: 'POST',
            body: { email, password, name },
          }
        );

        if (response.success && response.data) {
          const { user: userData, token: newToken } = response.data;
          setUser(userData);
          setToken(newToken);
          if (typeof window !== 'undefined') {
            localStorage.setItem('token', newToken);
          }
          return true;
        } else {
          setError(response.error || 'Registration failed');
          return false;
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Registration error';
        setError(message);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [request]
  );

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
  }, []);

  return {
    user,
    token,
    loading,
    error,
    login,
    register,
    logout,
    isAuthenticated: !!token && !!user,
  };
}
