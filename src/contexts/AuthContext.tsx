import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService } from '../services/api';
import { toast } from 'sonner';

interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  department?: string;
  designation?: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user;

  const login = async (username: string, password: string) => {
    try {
      setIsLoading(true);
      await apiService.login(username, password);

      // For now, we'll create a basic user object
      // In a real app, you might want to fetch user details from a /me endpoint
      const userData: User = {
        id: 1,
        username,
        email: '',
        first_name: '',
        last_name: '',
        department: 'Collections',
        designation: 'Collections Officer'
      };

      setUser(userData);
      toast.success('Login successful!');
    } catch (error) {
      console.error('Login failed:', error);
      toast.error(error instanceof Error ? error.message : 'Login failed');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    apiService.logout();
    setUser(null);
    toast.success('Logged out successfully');
  };

  const checkAuth = async () => {
    try {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('access_token');
        if (token) {
          // Verify token is still valid by making a test request
          await apiService.getDataStatus();

          // If successful, set user (you might want to decode JWT or fetch user info)
          const userData: User = {
            id: 1,
            username: 'admin', // This should come from JWT or API
            email: '',
            first_name: 'Admin',
            last_name: 'User',
            department: 'Collections',
            designation: 'Collections Officer'
          };
          setUser(userData);
        }
      }
    } catch (error) {
      console.warn('Token validation failed:', error);
      // Token is invalid, clear it
      apiService.logout();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const value: AuthContextType = {
    user,
    login,
    logout,
    isLoading,
    isAuthenticated,
    checkAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
