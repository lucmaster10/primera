import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load stored session when the app boots up in the browser.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const raw = window.localStorage.getItem('chambexUser');
    if (raw) {
      setUser(JSON.parse(raw));
    }
    setLoading(false);
  }, []);

  const persistUser = (nextUser) => {
    setUser(nextUser);
    if (typeof window !== 'undefined') {
      if (nextUser) {
        window.localStorage.setItem('chambexUser', JSON.stringify(nextUser));
      } else {
        window.localStorage.removeItem('chambexUser');
      }
    }
  };

  const login = async (credentials) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Unable to login');
    }
    persistUser(data.user);
    return data.user;
  };

  const register = async (details) => {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(details),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Unable to register');
    }
    persistUser(data.user);
    return data.user;
  };

  const logout = () => {
    persistUser(null);
  };

  const refreshUser = async (id) => {
    const response = await fetch(`/api/users/${id}`);
    if (!response.ok) return;
    const data = await response.json();
    persistUser(data.user);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, setUser: persistUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
