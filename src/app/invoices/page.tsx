// src/app/invoices/page.tsx
"use client";

import AuthenticatedPageWrapper from '@/components/core/AuthenticatedPageWrapper';
import InvoiceList from '@/components/invoices/InvoiceList';
import InvoiceSearchFilter from '@/components/invoices/InvoiceSearchFilter';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Invoice } from '@/lib/types';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/config/firebase';
import { collection, query, where, onSnapshot, orderBy, Timestamp } from 'firebase/firestore';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle }from "lucide-react";

export default function InvoicesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { userId } = useAuth();

  useEffect(() => {
    if (!userId || !db) {
      if (!db) setError("Database not available.");
      setLoading(false);
      return;
    }

    setLoading(true);
    const invoicesCol = collection(db, 'invoices');
    const q = query(
      invoicesCol, 
      where("userId", "==", userId),
      orderBy("invoiceDate", "desc") // Order by invoice date, newest first
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const fetchedInvoices: Invoice[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        // Convert Firestore Timestamps to ISO strings if they exist
        const invoiceDate = data.invoiceDate instanceof Timestamp ? data.invoiceDate.toDate().toISOString().split('T')[0] : data.invoiceDate;
        const dueDate = data.dueDate instanceof Timestamp ? data.dueDate.toDate().toISOString().split('T')[0] : data.dueDate;
        
        fetchedInvoices.push({ 
          id: doc.id, 
          ...data,
          invoiceDate,
          dueDate,
        } as Invoice);
      });
      setInvoices(fetchedInvoices);
      setLoading(false);
      setError(null);
    }, (err) => {
      console.error("Error fetching invoices: ", err);
      setError(err.message || "Failed to fetch invoices.");
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  return (
    <AuthenticatedPageWrapper>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <h1 className="text-3xl font-bold tracking-tight">Your Invoices</h1>
          <Link href="/invoices/new" passHref legacyBehavior>
            <Button>
              <PlusCircle className="mr-2 h-5 w-5" />
              Create New Invoice
            </Button>
          </Link>
        </div>
        <InvoiceSearchFilter searchTerm={searchTerm} onSearchChange={setSearchTerm} />
        
        {loading && <div className="flex justify-center items-center h-64"><LoadingSpinner message="Loading invoices..."/></div>}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {!loading && !error && <InvoiceList invoices={invoices} searchTerm={searchTerm} />}
      </div>
    </AuthenticatedPageWrapper>
  );
}
