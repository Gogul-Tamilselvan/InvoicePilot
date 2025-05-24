// src/app/invoices/[id]/view/page.tsx
"use client";

import AuthenticatedPageWrapper from '@/components/core/AuthenticatedPageWrapper';
import InvoicePreview from '@/components/invoices/InvoicePreview';
import PrintInvoiceButton from '@/components/invoices/PrintInvoiceButton';
import { useEffect, useState, useRef } from 'react'; // Added useRef
import type { Invoice } from '@/lib/types';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/config/firebase';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
import { useParams, useRouter } from 'next/navigation';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle }from "lucide-react";
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, FilePenLine } from 'lucide-react';

export default function ViewInvoicePage() {
  const router = useRouter();
  const params = useParams();
  const invoiceId = params.id as string;

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { userId } = useAuth();
  const componentToPrintRef = useRef<HTMLDivElement>(null); // Ref for printable content

  useEffect(() => {
    if (!userId || !db || !invoiceId) {
       if (!db) setError("Database not available.");
      setLoading(false);
      return;
    }

    setLoading(true);
    const fetchInvoice = async () => {
      try {
        const invoiceRef = doc(db, 'invoices', invoiceId);
        const docSnap = await getDoc(invoiceRef);

        if (docSnap.exists() && docSnap.data().userId === userId) {
           const data = docSnap.data();
           // Convert Firestore Timestamps to ISO strings
           const invoiceDate = data.invoiceDate instanceof Timestamp ? data.invoiceDate.toDate().toISOString().split('T')[0] : data.invoiceDate;
           const dueDate = data.dueDate instanceof Timestamp ? data.dueDate.toDate().toISOString().split('T')[0] : data.dueDate;
          setInvoice({ id: docSnap.id, ...data, invoiceDate, dueDate } as Invoice);
        } else {
          setError("Invoice not found or access denied.");
        }
      } catch (err: any) {
        console.error("Error fetching invoice: ", err);
        setError(err.message || "Failed to fetch invoice data.");
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [userId, invoiceId]);

  if (loading) {
    return <AuthenticatedPageWrapper><div className="flex justify-center items-center h-64"><LoadingSpinner message="Loading invoice..."/></div></AuthenticatedPageWrapper>;
  }

  if (error) {
    return (
      <AuthenticatedPageWrapper>
         <Alert variant="destructive" className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={() => router.push('/invoices')}>Back to Invoices</Button>
      </AuthenticatedPageWrapper>
    );
  }

  if (!invoice) {
    return <AuthenticatedPageWrapper><p>Invoice details could not be loaded.</p></AuthenticatedPageWrapper>;
  }

  return (
    <AuthenticatedPageWrapper>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 p-4 bg-card shadow rounded-lg print-hidden">
          <div>
            <Button variant="outline" onClick={() => router.back()} className="mr-2">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            <h1 className="text-2xl font-bold inline-block">Invoice {invoice.invoiceNumber}</h1>
          </div>
          <div className="flex gap-2">
            <Link href={`/invoices/${invoiceId}/edit`} passHref legacyBehavior>
              <Button variant="outline"><FilePenLine className="mr-2 h-4 w-4" /> Edit Invoice</Button>
            </Link>
            {/* Pass componentToPrintRef and invoiceNumber to PrintInvoiceButton */}
            <PrintInvoiceButton componentRef={componentToPrintRef} invoiceNumber={invoice.invoiceNumber} />
          </div>
        </div>
        {/* Pass componentToPrintRef to InvoicePreview */}
        <InvoicePreview invoice={invoice} ref={componentToPrintRef} />
      </div>
    </AuthenticatedPageWrapper>
  );
}
