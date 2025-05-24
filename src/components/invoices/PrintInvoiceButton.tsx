// src/components/invoices/PrintInvoiceButton.tsx
"use client";

import React from 'react';
import ReactToPrint from 'react-to-print';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button'; // Using ShadCN button

interface PrintInvoiceButtonProps {
  componentRef: React.RefObject<HTMLDivElement>;
  invoiceNumber: string;
}

export default function PrintInvoiceButton({ componentRef, invoiceNumber }: PrintInvoiceButtonProps) {
  return (
    <ReactToPrint
      trigger={() => (
        <Button variant="default" size="default" className="bg-accent hover:bg-accent/90 text-accent-foreground">
          <Download className="mr-2 h-4 w-4" />
          Download / Print PDF
        </Button>
      )}
      content={() => {
        const elementToPrint = componentRef.current;
        if (!elementToPrint) {
          console.error("ReactToPrint: componentRef.current is null when trying to get content.");
          // It's good practice to give user feedback if printing cannot proceed.
          // For example, you could use a toast notification here.
          alert("Error: Could not find the content to print. Please try again.");
          return null;
        }
        console.log("ReactToPrint: Successfully got componentRef.current for content.", elementToPrint);
        return elementToPrint;
      }}
      documentTitle={`Invoice-${invoiceNumber}`}
      onBeforeGetContent={() => {
        console.log("ReactToPrint: onBeforeGetContent called.");
        // You can return a Promise here if you need to do async work
        // before the content is copied for printing.
        return Promise.resolve();
      }}
      onBeforePrint={() => {
        console.log("ReactToPrint: onBeforePrint called. This is right before the print dialog opens.");
      }}
      onAfterPrint={() => {
        console.log("ReactToPrint: onAfterPrint called. This is after the print dialog is closed.");
      }}
      removeAfterPrint // Default is true, generally recommended
      // You might try `copyStyles={false}` if you suspect style conflicts,
      // but this usually means you need to ensure all styles are self-contained or globally available.
      // copyStyles={true} // Default is true
    />
  );
}
