// src/components/core/AuthCheck.tsx
"use client";

import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button'; // Added import for Button
import { auth } from '@/config/firebase'; // Added import for auth

interface AuthCheckProps {
  children: ReactNode;
}

export default function AuthCheck({ children }: AuthCheckProps) {
  const { user, loading } = useAuth(); // Fixed typo: removed underscore from loading_
  const router = useRouter();

  useEffect(() => {
    if (!auth) { // auth might be null if Firebase fails to initialize
      console.error("AuthCheck: Firebase auth is not initialized.");
      // Potentially redirect to an error page or show a global error message
      // For now, let it proceed to avoid blocking UI if it's a temporary glitch
      // but this is a critical failure point.
      return;
    }
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || (!user && auth)) { // Ensure auth is initialized before showing spinner indefinitely
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <LoadingSpinner size={64} message="Authenticating..." />
      </div>
    );
  }
  
  if (!user && !loading && !auth) { // Case where Firebase didn't init, user null, not loading
     return (
      <div className="flex h-screen w-screen items-center justify-center bg-background p-8 text-center">
        <div>
          <h1 className="text-2xl font-semibold text-destructive mb-4">Authentication Error</h1>
          <p className="text-muted-foreground">Could not initialize authentication service. Please try again later.</p>
           <Button onClick={() => router.push('/login')} className="mt-4">Go to Login</Button>
        </div>
      </div>
    );
  }


  return <>{children}</>;
}
