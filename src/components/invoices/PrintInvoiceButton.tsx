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
  // It's crucial that componentRef.current is available and correct when content() is called.
  // react-to-print clones the node returned by this function.

  return (
    <ReactToPrint
      trigger={() => (
        <Button variant="default" size="default" className="bg-accent hover:bg-accent/90 text-accent-foreground">
          <Download className="mr-2 h-4 w-4" />
          Download / Print PDF
        </Button>
      )}
      content={() => {
        // Ensure the ref is current.
        // This function is called by react-to-print internally.
        const elementToPrint = componentRef.current;
        if (!elementToPrint) {
          console.error("ReactToPrint: componentRef.current is null when trying to get content.");
          // Potentially show a user-facing error or prevent print dialog
          alert("Error: Could not find the content to print. Please try again or refresh the page.");
          return null; 
        }
        console.log("ReactToPrint: Successfully got componentRef.current for content.", elementToPrint);
        return elementToPrint; // Directly return the DOM node
      }}
      documentTitle={`Invoice-${invoiceNumber}`}
      onBeforeGetContent={() => {
        console.log("ReactToPrint: onBeforeGetContent called.");
        // This is a good place to ensure content is ready, though componentRef should already be set.
        // You could return a Promise here if needed for async preparation.
        return Promise.resolve();
      }}
      onBeforePrint={() => {
        console.log("ReactToPrint: onBeforePrint called. This is right before the print dialog opens.");
      }}
      onAfterPrint={() => {
        console.log("ReactToPrint: onAfterPrint called. This is after the print dialog is closed.");
      }}
      removeAfterPrint // Default is true, generally recommended
      // copyStyles={true} // Default is true. If issues persist, consider specific CSS for print.
    />
  );
}
