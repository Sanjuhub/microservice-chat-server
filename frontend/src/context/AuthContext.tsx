import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI } from '../services/api';
import type { User, LoginCredentials, RegisterCredentials } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
      // Decode token to get user info (simple JWT decode)
      try {
        const payload = JSON.parse(atob(storedToken.split('.')[1]));
        setUser({
          id: payload.id,
          name: payload.name,
          email: payload.email,
        });
      } catch (error) {
        console.error('Error decoding token:', error);
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (credentials: LoginCredentials) => {
    const response = await authAPI.login(credentials);
    if (response.token) {
      setToken(response.token);
      if (response.data) {
        setUser(response.data);
      } else {
        // Decode token to get user info
        try {
          const payload = JSON.parse(atob(response.token.split('.')[1]));
          setUser({
            id: payload.id,
            name: payload.name,
            email: payload.email,
          });
        } catch (error) {
          console.error('Error decoding token:', error);
        }
      }
    } else {
      throw new Error(response.message || 'Login failed');
    }
  };

  const register = async (credentials: RegisterCredentials) => {
    const response = await authAPI.register(credentials);
    if (response.data) {
      setUser(response.data);
      // After registration, automatically log in
      await login({
        email: credentials.email,
        password: credentials.password,
      });
    } else {
      throw new Error(response.message || 'Registration failed');
    }
  };

  const logout = () => {
    authAPI.logout();
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

