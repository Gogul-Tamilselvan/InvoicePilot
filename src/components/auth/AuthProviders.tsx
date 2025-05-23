// src/components/auth/AuthProviders.tsx
"use client";

import { AuthProvider } from '@/contexts/AuthContext';
import type { ReactNode } from 'react';

interface AuthProvidersProps {
  children: ReactNode;
}

export default function AuthProviders({ children }: AuthProvidersProps) {
  return <AuthProvider>{children}</AuthProvider>;
}
