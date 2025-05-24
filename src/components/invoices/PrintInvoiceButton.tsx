// src/components/invoices/PrintInvoiceButton.tsx
"use client";

import React from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useReactToPrint } from 'react-to-print';
import { useToast } from '@/hooks/use-toast';

interface PrintInvoiceButtonProps {
  invoiceNumber: string;
  componentRef: React.RefObject<HTMLDivElement>;
}

export default function PrintInvoiceButton({ invoiceNumber, componentRef }: PrintInvoiceButtonProps) {
  const { toast } = useToast();

  const handlePrint = useReactToPrint({
    content: () => {
      console.log("ReactToPrint: content() callback. componentRef.current:", componentRef.current);
      if (!componentRef.current) {
        console.error("ReactToPrint: content() callback - componentRef.current is null.");
      }
      return componentRef.current;
    },
    documentTitle: `Invoice-${invoiceNumber}`,
    onBeforeGetContent: () => {
      console.log("ReactToPrint: onBeforeGetContent called.");
      // It's good practice to return a Promise here if you do async work
      return Promise.resolve();
    },
    onBeforePrint: () => {
      console.log("ReactToPrint: onBeforePrint called.");
      return Promise.resolve();
    },
    onAfterPrint: () => {
      console.log("ReactToPrint: onAfterPrint called.");
    },
    removeAfterPrint: true, // Cleans up the iframe used for printing
  });

  const onButtonClick = () => {
    console.log("PrintInvoiceButton: onButtonClick triggered. componentRef.current:", componentRef.current);
    if (componentRef.current) {
      console.log("PrintInvoiceButton: componentRef.current is valid, calling handlePrint().");
      handlePrint();
    } else {
      console.error("PrintInvoiceButton: componentRef.current is null or undefined. Cannot print.");
      toast({
        variant: "destructive",
        title: "Print Error",
        description: "Could not find the content to print. Please ensure the invoice preview is loaded.",
      });
    }
  };

  return (
    <Button
      onClick={onButtonClick}
      variant="default"
      size="default"
      className="bg-accent hover:bg-accent/90 text-accent-foreground"
    >
      <Download className="mr-2 h-4 w-4" />
      Download / Print PDF
    </Button>
  );
}
