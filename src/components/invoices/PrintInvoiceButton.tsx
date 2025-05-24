// src/components/invoices/PrintInvoiceButton.tsx
"use client";

import React from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface PrintInvoiceButtonProps {
  invoiceNumber: string;
  // componentRef is no longer needed for window.print()
}

export default function PrintInvoiceButton({ invoiceNumber }: PrintInvoiceButtonProps) {
  const { toast } = useToast();

  const handleNativePrint = () => {
    // Temporarily set document title for a better default PDF filename
    const originalTitle = document.title;
    document.title = `Invoice-${invoiceNumber}`;
    
    try {
      window.print();
    } catch (error) {
      console.error("Error triggering window.print():", error);
      toast({
        variant: "destructive",
        title: "Print Error",
        description: "Could not open the print dialog.",
      });
    } finally {
      // Restore original document title after print dialog is likely closed
      // This might run before the user is done with the dialog, but it's a common practice.
      // A more robust solution might involve listening to afterprint/beforeprint events if needed.
      document.title = originalTitle;
    }
  };

  return (
    <Button
      onClick={handleNativePrint}
      variant="default"
      size="default"
      className="bg-accent hover:bg-accent/90 text-accent-foreground print:hidden" // Added print:hidden
    >
      <Download className="mr-2 h-4 w-4" />
      Download / Print PDF
    </Button>
  );
}
