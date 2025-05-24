// src/components/invoices/PrintInvoiceButton.tsx
"use client";

import React from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useReactToPrint } from 'react-to-print';
import { useToast } from '@/hooks/use-toast';

interface PrintInvoiceButtonProps {
  componentRef: React.RefObject<HTMLDivElement>;
  invoiceNumber: string;
}

export default function PrintInvoiceButton({ componentRef, invoiceNumber }: PrintInvoiceButtonProps) {
  const { toast } = useToast();

  const handlePrint = useReactToPrint({
    content: () => {
      console.log("ReactToPrint: content() callback. componentRef.current:", componentRef.current);
      if (!componentRef.current) {
        toast({
          variant: "destructive",
          title: "Print Error",
          description: "Content to print is not available.",
        });
        return null;
      }
      return componentRef.current;
    },
    documentTitle: `Invoice-${invoiceNumber}`,
    onBeforeGetContent: () => {
      console.log("ReactToPrint: onBeforeGetContent called.");
      return new Promise<void>((resolve) => {
        // You could add a small delay here if needed for content to fully render,
        // but usually not necessary if componentRef.current is already populated.
        resolve();
      });
    },
    onBeforePrint: () => console.log("ReactToPrint: onBeforePrint called."),
    onAfterPrint: () => console.log("ReactToPrint: onAfterPrint called."),
    removeAfterPrint: true, // Helps clean up if the library adds elements to the DOM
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
        description: "The content to print is not ready. Please wait and try again.",
      });
    }
  };

  return (
    <Button
      onClick={onButtonClick}
      variant="default"
      size="default"
      className="bg-accent hover:bg-accent/90 text-accent-foreground print-hidden"
    >
      <Download className="mr-2 h-4 w-4" />
      Download / Print PDF
    </Button>
  );
}
