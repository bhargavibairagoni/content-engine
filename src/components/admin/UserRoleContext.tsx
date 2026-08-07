'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

export type UserRole = 'writer' | 'admin';

interface UserProfile {
  name: string;
  role: string;
  roleType: UserRole;
  avatar: string;
}

interface UserRoleContextType {
  currentUser: UserProfile;
  setRoleType: (role: UserRole) => void;
}

const defaultWriter: UserProfile = {
  name: 'Sarah Jenkins',
  role: 'Senior Tech Writer',
  roleType: 'writer',
  avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
};

const defaultAdmin: UserProfile = {
  name: 'Alex Rivera',
  role: 'Chief Editor & Admin',
  roleType: 'admin',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
};

const UserRoleContext = createContext<UserRoleContextType | undefined>(undefined);

export function UserRoleProvider({ children }: { children: ReactNode }) {
  const [roleType, setRoleState] = useState<UserRole>('writer');

  const currentUser = roleType === 'writer' ? defaultWriter : defaultAdmin;

  const setRoleType = (role: UserRole) => {
    setRoleState(role);
  };

  return (
    <UserRoleContext.Provider value={{ currentUser, setRoleType }}>
      {children}
    </UserRoleContext.Provider>
  );
}

export function useUserRole() {
  const context = useContext(UserRoleContext);
  if (!context) {
    throw new Error('useUserRole must be used within a UserRoleProvider');
  }
  return context;
}
