'use client';

import React, { ReactNode } from 'react';
import { ToastProvider } from './ui/Toast';
import { UserRoleProvider } from './admin/UserRoleContext';

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <UserRoleProvider>{children}</UserRoleProvider>
    </ToastProvider>
  );
}
