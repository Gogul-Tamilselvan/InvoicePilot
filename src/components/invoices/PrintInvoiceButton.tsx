// src/components/invoices/PrintInvoiceButton.tsx
"use client";

import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PrintInvoiceButtonProps {
  invoiceNumber: string;
}

export default function PrintInvoiceButton({ invoiceNumber }: PrintInvoiceButtonProps) {
  const handlePrint = () => {
    const originalTitle = document.title;
    document.title = `Invoice-${invoiceNumber}`;
    window.print();
    document.title = originalTitle; // Restore original title
  };

  return (
    <Button
      onClick={handlePrint}
      variant="default"
      size="default"
      className="bg-accent hover:bg-accent/90 text-accent-foreground print:hidden"
    >
      <Download className="mr-2 h-4 w-4" />
      Download / Print PDF
    </Button>
  );
}
