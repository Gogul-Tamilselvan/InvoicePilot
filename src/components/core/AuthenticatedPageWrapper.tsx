// src/components/core/AuthenticatedPageWrapper.tsx
import type { ReactNode } from 'react';
import AuthCheck from './AuthCheck';
import AppLayout from './AppLayout';

interface AuthenticatedPageWrapperProps {
  children: ReactNode;
}

export default function AuthenticatedPageWrapper({ children }: AuthenticatedPageWrapperProps) {
  return (
    <AuthCheck>
      <AppLayout>{children}</AppLayout>
    </AuthCheck>
  );
}
