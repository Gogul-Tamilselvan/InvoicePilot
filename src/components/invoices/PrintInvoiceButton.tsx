// src/components/invoices/PrintInvoiceButton.tsx
"use client";

import React from 'react';
import { useReactToPrint } from 'react-to-print';
import { Download } from 'lucide-react';

interface PrintInvoiceButtonProps {
  componentRef: React.RefObject<HTMLDivElement>;
  invoiceNumber: string;
}

export default function PrintInvoiceButton({ componentRef, invoiceNumber }: PrintInvoiceButtonProps) {
  const handlePrint = useReactToPrint({
    content: () => {
      // Ensure the ref points to an HTMLElement
      if (componentRef.current && componentRef.current instanceof HTMLElement) {
        return componentRef.current;
      }
      console.error("PrintInvoiceButton: componentRef.current is not a valid HTMLElement or is null when trying to print.");
      // Returning null should be handled gracefully by react-to-print,
      // but if it's not, it might lead to unexpected behavior.
      return null;
    },
    documentTitle: `Invoice-${invoiceNumber}`,
    removeAfterPrint: false,
  });

  const onButtonClick = () => {
    if (componentRef.current) {
      // Defer the call to handlePrint until after the current browser repaint cycle
      requestAnimationFrame(() => {
        handlePrint();
      });
    } else {
      console.error("Cannot print: The content to print (componentRef.current) is not available.");
      // It's good practice to give user feedback if printing cannot proceed.
      alert("Error: Content to print is not ready. Please ensure the invoice preview has loaded and try again.");
    }
  };

  return (
    <button
      onClick={onButtonClick}
      style={{
        // Basic, universally compatible styles to minimize potential conflicts
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '10px 15px',
        fontSize: '14px',
        fontWeight: '500',
        color: 'white', // Example text color
        backgroundColor: 'hsl(var(--primary))', // Using HSL variable for primary color
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
        gap: '8px', // Space between icon and text
      }}
      onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'hsl(var(--primary) / 0.9)')} // Slightly darken on hover
      onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'hsl(var(--primary))')} // Revert on mouse out
    >
      <Download style={{ height: '16px', width: '16px' }} />
      Download / Print PDF
    </button>
  );
}
