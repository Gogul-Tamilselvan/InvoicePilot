// src/components/invoices/PrintInvoiceButton.tsx
"use client";

import React from 'react';
import { useReactToPrint } from 'react-to-print';
// Removed: import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react'; // Kept Printer, using Download as per existing code
import { cn } from '@/lib/utils'; // For applying styles
import { buttonVariants } from '@/components/ui/button'; // To get consistent styles

interface PrintInvoiceButtonProps {
  componentRef: React.RefObject<HTMLDivElement>;
  invoiceNumber: string;
}

export default function PrintInvoiceButton({ componentRef, invoiceNumber }: PrintInvoiceButtonProps) {
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: `Invoice-${invoiceNumber}`,
    // onBeforeGetContent: () => Promise.resolve(), // Optional: async operations before print
    // onBeforePrint: () => console.log('before print'), // Optional
    // onAfterPrint: () => console.log('after print'), // Optional
    removeAfterPrint: false, // Set to true if you want to remove the iframe after print
  });

  return (
    <button 
      onClick={handlePrint} 
      className={cn(
        buttonVariants({ variant: 'default', size: 'default' }), // Apply standard button styles
        "w-full md:w-auto" // Add specific classes used before
      )}
    >
      <Download className="mr-2 h-4 w-4" /> 
      Download / Print PDF
    </button>
  );
}
