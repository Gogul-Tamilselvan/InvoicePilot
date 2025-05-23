// src/app/invoices/new/page.tsx
"use client"; // Required because AuthenticatedPageWrapper and InvoiceForm are client components

import AuthenticatedPageWrapper from '@/components/core/AuthenticatedPageWrapper';
import InvoiceForm from '@/components/invoices/InvoiceForm';
import { db, auth } from '@/config/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

export default function NewInvoicePage() {
  const [invoiceCount, setInvoiceCount] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInvoiceCount = async () => {
      if (!db || !auth?.currentUser?.uid) {
        // Wait for auth to be ready or db to be initialized
        if(!db) setError("Database not initialized.");
        if(!auth?.currentUser?.uid) setError("User not authenticated.");
        setLoading(false);
        return;
      }
      try {
        const q = query(collection(db, "invoices"), where("userId", "==", auth.currentUser.uid));
        const querySnapshot = await getDocs(q);
        setInvoiceCount(querySnapshot.size);
      } catch (err: any) {
        console.error("Error fetching invoice count:", err);
        setError(err.message || "Failed to fetch invoice count.");
      } finally {
        setLoading(false);
      }
    };

    if (auth?.currentUser) { // Only fetch if user is available (implies auth is somewhat ready)
      fetchInvoiceCount();
    } else {
      // Could be auth is still loading, or user is not logged in (AuthCheck should handle this)
      // Let's subscribe to auth state changes or rely on AuthCheck to redirect.
      // For now, if no currentUser, assume loading or redirect will happen.
      const unsubscribe = auth?.onAuthStateChanged(user => {
        if (user) fetchInvoiceCount();
        else setLoading(false); // No user, no count to fetch
      });
      return () => unsubscribe?.();
    }
  }, []); // Run once on mount

  if (loading) {
    return (
      <AuthenticatedPageWrapper>
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner message="Loading form..." />
        </div>
      </AuthenticatedPageWrapper>
    );
  }

  if (error) {
     return (
      <AuthenticatedPageWrapper>
        <div className="text-destructive p-4 border border-destructive bg-destructive/10 rounded-md">
          Error: {error}
        </div>
      </AuthenticatedPageWrapper>
    );
  }
  
  return (
    <AuthenticatedPageWrapper>
      <InvoiceForm invoiceCount={invoiceCount} />
    </AuthenticatedPageWrapper>
  );
}
