// src/components/invoices/PrintInvoiceButton.tsx
"use client";

import React from 'react';
import ReactToPrint from 'react-to-print'; // Import the component
import { Download } from 'lucide-react';

interface PrintInvoiceButtonProps {
  componentRef: React.RefObject<HTMLDivElement>;
  invoiceNumber: string;
}

export default function PrintInvoiceButton({ componentRef, invoiceNumber }: PrintInvoiceButtonProps) {
  
  // This function returns the JSX for the button that will trigger the print
  const triggerButton = () => (
    <button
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

  return (
    <ReactToPrint
      trigger={triggerButton}
      content={() => {
        // Ensure the ref points to an HTMLElement
        if (componentRef.current && componentRef.current instanceof HTMLElement) {
          return componentRef.current;
        }
        console.error("ReactToPrint: componentRef.current is not a valid HTMLElement or is null when trying to print.");
        // Returning null should be handled gracefully by react-to-print.
        // If the error persists, this part might also need debugging.
        return null;
      }}
      documentTitle={`Invoice-${invoiceNumber}`}
      removeAfterPrint // This is true by default, ensures the print iframe is removed
    />
  );
}
