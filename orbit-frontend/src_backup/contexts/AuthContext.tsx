import React, { createContext, useContext, useEffect, useState } from 'react';
import apiClient from '@/api/client';
import { auth } from '@/config/firebase'; // Keep for logout

interface OrbitUser {
  id: string;
  alias: string;
  role: string;
  createdAt: string;
  lastActive: string;
}

interface AuthContextType {
  orbitUser: OrbitUser | null;
  loading: boolean;
  login: (token: string, user: OrbitUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  orbitUser: null,
  loading: true,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [orbitUser, setOrbitUser] = useState<OrbitUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('orbit_token');
      if (!token) {
        setOrbitUser(null);
        setLoading(false);
        return;
      }

      try {
        const res = await apiClient.get('/auth/me');
        setOrbitUser(res.data);
      } catch (error) {
        // Token invalid or expired
        localStorage.removeItem('orbit_token');
        setOrbitUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = (token: string, user: OrbitUser) => {
    localStorage.setItem('orbit_token', token);
    setOrbitUser(user);
  };

  const logout = async () => {
    localStorage.removeItem('orbit_token');
    setOrbitUser(null);
    try {
      await auth.signOut();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AuthContext.Provider value={{ orbitUser, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
