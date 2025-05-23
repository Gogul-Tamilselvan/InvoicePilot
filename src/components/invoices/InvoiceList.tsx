// src/components/invoices/InvoiceList.tsx
"use client";

import type { Invoice } from '@/lib/types';
import InvoiceListItem from './InvoiceListItem';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import Image from 'next/image';

interface InvoiceListProps {
  invoices: Invoice[];
  searchTerm: string;
}

export default function InvoiceList({ invoices, searchTerm }: InvoiceListProps) {
  const filteredInvoices = invoices.filter(invoice =>
    invoice.client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!invoices.length) {
    return (
      <div className="text-center py-10">
         <Image src="https://placehold.co/128x128.png?text=?" alt="No Invoices Illustration" width={128} height={128} className="mx-auto mb-4 rounded-lg opacity-70" data-ai-hint="empty box document"/>
        <h3 className="text-xl font-semibold mb-2">No Invoices Yet</h3>
        <p className="text-muted-foreground">Looks like you haven't created any invoices. Get started by creating a new one!</p>
      </div>
    );
  }
  
  if (!filteredInvoices.length && searchTerm) {
    return (
       <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>No Results Found</AlertTitle>
        <AlertDescription>
          Your search for &quot;{searchTerm}&quot; did not match any invoices. Try different keywords or check for typos.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {filteredInvoices.map((invoice) => (
        <InvoiceListItem key={invoice.id} invoice={invoice} />
      ))}
    </div>
  );
}
