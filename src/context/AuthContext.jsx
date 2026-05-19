import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const AuthContext = createContext(null);

function resolveApiBaseUrl() {
  const reverseProxyDefault = `${window.location.origin}/php-front/api`;
  const directContainerDefault = `${window.location.protocol}//${window.location.hostname}:8087/api`;
  const dynamicDefault = window.location.port === '8088' ? directContainerDefault : reverseProxyDefault;
  const raw = (import.meta.env.VITE_API_URL || dynamicDefault).replace(/\/$/, '');
  return raw.endsWith('/api') ? raw : `${raw}/api`;
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasCheckedAuth, setHasCheckedAuth] = useState(false);
  const [error, setError] = useState(null);
  const [require2fa, setRequire2fa] = useState(false);
  const [twofaUsername, setTwofaUsername] = useState(null);
  const authCheckInFlight = useRef(false);

  const API_URL = resolveApiBaseUrl();

  // Check if user is already logged in
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    // Evitar múltiples peticiones concurrentes a /auth/sso-status
    if (authCheckInFlight.current) {
      return !!user;
    }
    authCheckInFlight.current = true;
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/sso-status`, {
        credentials: 'include',
      });
      const data = await response.json();
      
      if (data.authenticated && data.user) {
        setUser(data.user);
        return true;
      } else {
        setUser(null);
        return false;
      }
    } catch (err) {
      console.error('Auth check failed:', err);
      setUser(null);
      return false;
    } finally {
      setHasCheckedAuth(true);
      setLoading(false);
      authCheckInFlight.current = false;
    }
  };

  const login = async (username, password) => {
    setError(null);
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      if (data && data.success === false) {
        throw new Error(data.error || data.message || 'Login failed');
      }

      if (data.user) {
        setUser(data.user);
        return { success: true, requires2fa: false };
      }

      // Si no hay usuario, tratamos el flujo como 2FA requerido
      setRequire2fa(true);
      setTwofaUsername(username);
      return { success: false, requires2fa: true };
    } catch (err) {
      setError(err.message);
      return { success: false, requires2fa: false, error: err.message };
    }
  };

  const startTwofa = (username) => {
    if (!username) return;
    setRequire2fa(true);
    setTwofaUsername(username);
  };

  const verify2fa = async (username, code) => {
    setError(null);
    try {
      const response = await fetch(`${API_URL}/auth/verify-2fa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, code }),
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || data.message || 'Código inválido');
      }

      // Establecer usuario inmediatamente
      if (data.user) {
        setUser(data.user);
      }
      setRequire2fa(false);
      setTwofaUsername(null);
      
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const resend2fa = async (username) => {
    setError(null);
    try {
      const response = await fetch(`${API_URL}/auth/request-2fa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
        credentials: 'include',
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || data.message || 'No se pudo reenviar el código');
      }

      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const register = async (userData) => {
    setError(null);
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      // Después de registrar, hacer login automático
      return await login(userData.username, userData.password);
    } catch (err) {
      setError(err.message);
      return { success: false, requires2fa: false, error: err.message };
    }
  };

  const logout = async () => {
    try {
      await fetch(`${API_URL}/auth/sso-logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
      setError(null);
      setRequire2fa(false);
      setTwofaUsername(null);
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      hasCheckedAuth,
      error, 
      login, 
      register, 
      verify2fa,
      resend2fa,
      logout,
      checkAuth,
      clearError,
      require2fa,
      twofaUsername,
      startTwofa
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
