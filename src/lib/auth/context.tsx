'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserAccount, ModuleAccessPermissions } from '../types';
import { INITIAL_USERS } from '../data/mockData';

interface AuthContextType {
  currentUser: UserAccount | null;
  users: UserAccount[];
  isAuthenticated: boolean;
  login: (username: string, password: string) => { success: boolean; message?: string };
  logout: () => void;
  hasAccess: (moduleKey: keyof ModuleAccessPermissions) => boolean;
  addUser: (user: Omit<UserAccount, 'id' | 'createdAt'>, password?: string) => void;
  updateUserPermissions: (userId: string, permissions: ModuleAccessPermissions) => void;
  toggleUserStatus: (userId: string) => void;
  deleteUser: (userId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(INITIAL_USERS[0]); // Default to Super Admin

  useEffect(() => {
    const savedUsers = localStorage.getItem('saeed_users_data');
    if (savedUsers) {
      try {
        setUsers(JSON.parse(savedUsers));
      } catch (e) {
        console.error('Failed to parse saved users', e);
      }
    }
    const savedSession = localStorage.getItem('saeed_current_user');
    if (savedSession) {
      try {
        setCurrentUser(JSON.parse(savedSession));
      } catch (e) {
        console.error('Failed to parse current user', e);
      }
    }
  }, []);

  const saveUsers = (newUsers: UserAccount[]) => {
    setUsers(newUsers);
    localStorage.setItem('saeed_users_data', JSON.stringify(newUsers));
  };

  const login = (username: string, password: string) => {
    // Super Admin hardcoded check
    if (username.trim() === 'Saeeddev' && password === 'Saeed@@2026') {
      const adminUser = users.find(u => u.username === 'Saeeddev') || INITIAL_USERS[0];
      setCurrentUser(adminUser);
      localStorage.setItem('saeed_current_user', JSON.stringify(adminUser));
      return { success: true };
    }

    // Other users check
    const found = users.find(
      u => u.username.toLowerCase() === username.trim().toLowerCase() && u.isActive
    );

    if (found) {
      // In demo mode, standard password or same password accepted
      setCurrentUser(found);
      localStorage.setItem('saeed_current_user', JSON.stringify(found));
      return { success: true };
    }

    return { success: false, message: 'Invalid username or password' };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('saeed_current_user');
  };

  const hasAccess = (moduleKey: keyof ModuleAccessPermissions): boolean => {
    if (!currentUser) return false;
    // Super Admin has master unrestricted access
    if (currentUser.username === 'Saeeddev') return true;
    return !!currentUser.permissions[moduleKey];
  };

  const addUser = (userData: Omit<UserAccount, 'id' | 'createdAt'>) => {
    const newUser: UserAccount = {
      ...userData,
      id: `user-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const updated = [...users, newUser];
    saveUsers(updated);
  };

  const updateUserPermissions = (userId: string, permissions: ModuleAccessPermissions) => {
    const updated = users.map(u => {
      if (u.id === userId) {
        const mod = { ...u, permissions };
        if (currentUser && currentUser.id === userId) {
          setCurrentUser(mod);
          localStorage.setItem('saeed_current_user', JSON.stringify(mod));
        }
        return mod;
      }
      return u;
    });
    saveUsers(updated);
  };

  const toggleUserStatus = (userId: string) => {
    if (userId === 'user-admin') return; // Cannot disable super admin
    const updated = users.map(u => (u.id === userId ? { ...u, isActive: !u.isActive } : u));
    saveUsers(updated);
  };

  const deleteUser = (userId: string) => {
    if (userId === 'user-admin') return; // Cannot delete super admin
    const updated = users.filter(u => u.id !== userId);
    saveUsers(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        isAuthenticated: !!currentUser,
        login,
        logout,
        hasAccess,
        addUser,
        updateUserPermissions,
        toggleUserStatus,
        deleteUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
