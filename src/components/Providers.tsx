'use client';

import React, { ReactNode } from 'react';
import { ToastProvider } from './ui/Toast';
import { AuthProvider } from './auth/AuthContext';

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ToastProvider>{children}</ToastProvider>
    </AuthProvider>
  );
}
