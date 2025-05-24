// src/components/invoices/PrintInvoiceButton.tsx
"use client";

import React from 'react'; // Ensure React is imported for RefObject
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useReactToPrint } from 'react-to-print';
import { useToast } from '@/hooks/use-toast';

interface PrintInvoiceButtonProps {
  invoiceNumber: string;
  componentRef: React.RefObject<HTMLDivElement>; // Accept the ref as a prop
}

export default function PrintInvoiceButton({ invoiceNumber, componentRef }: PrintInvoiceButtonProps) {
  const { toast } = useToast();

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: `Invoice-${invoiceNumber}`,
    onBeforeGetContent: () => {
      return new Promise<void>((resolve) => {
        // You can add logic here if needed before content is fetched
        resolve();
      });
    },
    onBeforePrint: () => {
       return new Promise<void>((resolve) => {
        // You can add logic here if needed before printing starts
        resolve();
      });
    },
    onAfterPrint: () => {
      // Logic after printing is done or cancelled
    },
    removeAfterPrint: true, // Cleans up the iframe used for printing
  });

  const onButtonClick = () => {
    if (componentRef.current) {
      handlePrint();
    } else {
      console.error("PrintInvoiceButton: componentRef.current is null. Cannot print.");
      toast({
        variant: "destructive",
        title: "Print Error",
        description: "Could not find the content to print. Please try again.",
      });
    }
  };

  return (
    <Button
      onClick={onButtonClick}
      variant="default"
      size="default"
      className="bg-accent hover:bg-accent/90 text-accent-foreground" // Removed print:hidden as react-to-print handles its own iframe
    >
      <Download className="mr-2 h-4 w-4" />
      Download / Print PDF
    </Button>
  );
}
