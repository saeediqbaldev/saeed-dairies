'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserAccount, ModuleAccessPermissions } from '../types';
import { INITIAL_USERS } from '../data/mockData';

interface AuthContextType {
  currentUser: UserAccount | null;
  users: UserAccount[];
  isAuthenticated: boolean;
  isAdminOrChief: boolean;
  login: (username: string, password: string) => { success: boolean; message?: string };
  logout: () => void;
  hasAccess: (moduleKey: keyof ModuleAccessPermissions) => boolean;
  addUser: (user: Omit<UserAccount, 'id' | 'createdAt'>, password?: string) => void;
  updateUserPermissions: (userId: string, permissions: ModuleAccessPermissions) => void;
  updateUserProfile: (userId: string, profileData: Partial<Omit<UserAccount, 'id' | 'role' | 'permissions'>>) => void;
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

  const isAdminOrChief = React.useMemo(() => {
    if (!currentUser) return false;
    const role = currentUser.role.toLowerCase();
    const user = currentUser.username.toLowerCase();
    return (
      user === 'saeeddev' ||
      role.includes('admin') ||
      role.includes('chief') ||
      role.includes('owner') ||
      role.includes('farm manager')
    );
  }, [currentUser]);

  const login = (username: string, password: string) => {
    const trimmedUser = username.trim();
    if (trimmedUser.toLowerCase() === 'saeeddev' && password === 'Saeed@@2026') {
      const adminUser = users.find(u => u.username.toLowerCase() === 'saeeddev') || INITIAL_USERS[0];
      setCurrentUser(adminUser);
      localStorage.setItem('saeed_current_user', JSON.stringify(adminUser));
      return { success: true };
    }

    const found = users.find(
      u => u.username.toLowerCase() === trimmedUser.toLowerCase() && u.isActive
    );

    if (found) {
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
    if (isAdminOrChief) return true;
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

  const updateUserProfile = (userId: string, profileData: Partial<Omit<UserAccount, 'id' | 'role' | 'permissions'>>) => {
    const updated = users.map(u => {
      if (u.id === userId) {
        // Prevent editing role or permissions here
        const mod = {
          ...u,
          fullName: profileData.fullName ?? u.fullName,
          username: profileData.username ?? u.username,
          email: profileData.email ?? u.email,
          phone: profileData.phone ?? u.phone,
          cnic: profileData.cnic ?? u.cnic,
          avatar: profileData.avatar ?? u.avatar,
        };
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
    if (userId === 'user-admin') return;
    const updated = users.map(u => (u.id === userId ? { ...u, isActive: !u.isActive } : u));
    saveUsers(updated);
  };

  const deleteUser = (userId: string) => {
    if (userId === 'user-admin') return;
    const updated = users.filter(u => u.id !== userId);
    saveUsers(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        isAuthenticated: !!currentUser,
        isAdminOrChief,
        login,
        logout,
        hasAccess,
        addUser,
        updateUserPermissions,
        updateUserProfile,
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
