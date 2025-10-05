import React, { createContext, useContext, useEffect, useState } from 'react';

interface User {
  email: string;
  masterPassword: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedEmail = localStorage.getItem('userEmail');
    const storedPassword = sessionStorage.getItem('masterPassword');

    if (storedEmail && storedPassword) {
      setUser({ email: storedEmail, masterPassword: storedPassword });
    }
    setIsLoading(false);
  }, []);

  const signup = async (email: string, password: string) => {
    const users = JSON.parse(localStorage.getItem('users') || '{}');

    if (users[email]) {
      throw new Error('User already exists');
    }

    users[email] = {
      passwordHash: await hashPassword(password),
      createdAt: new Date().toISOString()
    };

    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('userEmail', email);
    sessionStorage.setItem('masterPassword', password);

    setUser({ email, masterPassword: password });
  };

  const login = async (email: string, password: string) => {
    const users = JSON.parse(localStorage.getItem('users') || '{}');

    if (!users[email]) {
      throw new Error('User not found');
    }

    const isValid = await verifyPassword(password, users[email].passwordHash);
    if (!isValid) {
      throw new Error('Invalid password');
    }

    localStorage.setItem('userEmail', email);
    sessionStorage.setItem('masterPassword', password);

    setUser({ email, masterPassword: password });
  };

  const logout = () => {
    localStorage.removeItem('userEmail');
    sessionStorage.removeItem('masterPassword');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return btoa(String.fromCharCode(...new Uint8Array(hash)));
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const newHash = await hashPassword(password);
  return newHash === hash;
}
