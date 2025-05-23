// src/components/invoices/PrintInvoiceButton.tsx
"use client";

import React from 'react';
import { useReactToPrint } from 'react-to-print';
import { Button } from '@/components/ui/button';
import { Printer, Download } from 'lucide-react'; // Using Printer icon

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
    <Button onClick={handlePrint} className="w-full md:w-auto">
      <Download className="mr-2 h-4 w-4" /> 
      Download / Print PDF
    </Button>
  );
}
