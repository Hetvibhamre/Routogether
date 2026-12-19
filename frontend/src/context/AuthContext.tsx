import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Notification } from '../types/index.js';
import { api } from '../services/api.js';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  quickSwitch: (roleOrEmail: 'admin' | 'ops' | 'arjun' | 'priya') => Promise<void>;
  notifications: Notification[];
  unreadCount: number;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('routogether_token'));
  const [loading, setLoading] = useState<boolean>(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const fetchUserData = async () => {
    try {
      if (!localStorage.getItem('routogether_token')) {
        setUser(null);
        setNotifications([]);
        setLoading(false);
        return;
      }
      const data = await api.getMe();
      setUser(data.user);

      // Fetch notifications
      const notifData = await api.getNotifications().catch(() => ({ notifications: [] }));
      setNotifications(notifData.notifications || []);
    } catch (err) {
      console.warn('Auth session invalid or expired:', err);
      localStorage.removeItem('routogether_token');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  const login = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const res = await api.login({ email, password: pass });
      localStorage.setItem('routogether_token', res.token);
      setToken(res.token);
      setUser(res.user);
      await fetchUserData();
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: any) => {
    setLoading(true);
    try {
      const res = await api.register(data);
      localStorage.setItem('routogether_token', res.token);
      setToken(res.token);
      setUser(res.user);
      await fetchUserData();
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('routogether_token');
    setToken(null);
    setUser(null);
    setNotifications([]);
  };

  const quickSwitch = async (roleOrEmail: 'admin' | 'ops' | 'arjun' | 'priya') => {
    let email = '';
    let pass = '';
    if (roleOrEmail === 'admin') {
      email = 'admin@routogether.com';
      pass = 'admin123';
    } else if (roleOrEmail === 'ops') {
      email = 'ops@routogether.com';
      pass = 'ops123';
    } else if (roleOrEmail === 'arjun') {
      email = 'arjun.sharma@example.com';
      pass = 'travel123';
    } else if (roleOrEmail === 'priya') {
      email = 'priya.patel@example.com';
      pass = 'travel123';
    }
    await login(email, pass);
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        quickSwitch,
        notifications,
        unreadCount,
        refreshUserData: fetchUserData
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

