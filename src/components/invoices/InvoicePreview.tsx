// src/components/invoices/InvoicePreview.tsx
import type { Invoice } from '@/lib/types';
import ModernTemplate from './templates/ModernTemplate';
import ClassicTemplate from './templates/ClassicTemplate';
import MinimalistTemplate from './templates/MinimalistTemplate';
import React from 'react';

interface InvoicePreviewProps {
  invoice: Invoice;
}

// Use React.forwardRef to allow the parent component to get a ref to the DOM element
const InvoicePreview = React.forwardRef<HTMLDivElement, InvoicePreviewProps>(({ invoice }, ref) => {
  const renderTemplate = () => {
    // Prepare props to pass to the templates, including agency details
    const templateProps = {
      invoice,
      agencyName: invoice.agencyName,
      agencyAddress: invoice.agencyAddress,
      agencyContact: invoice.agencyContact,
      agencyLogoUrl: invoice.agencyLogoUrl,
    };

    switch (invoice.templateId) {
      case 'modern':
        return <ModernTemplate {...templateProps} />;
      case 'classic':
        return <ClassicTemplate {...templateProps} />;
      case 'minimalist':
        return <MinimalistTemplate {...templateProps} />;
      default:
        return <ModernTemplate {...templateProps} />; // Default to modern
    }
  };

  return (
    <div ref={ref} className="invoice-preview-container bg-gray-100 p-4 md:p-8 print:bg-transparent print:p-0 flex justify-center">
      <div className="max-w-[210mm] w-full"> {/* Ensures content is constrained to A4-like width for screen display */}
        {renderTemplate()}
      </div>
      <style jsx global>{`
        @media print {
          .invoice-preview-container {
            display: block !important; /* Ensure it's not hidden by other print rules */
            padding: 0 !important;
            background-color: transparent !important;
            box-shadow: none !important;
            width: 100% !important; /* Take full printable width */
            margin: 0 !important;
          }
           .invoice-preview-container > div { /* The direct child wrapper for the template */
            max-width: none !important; 
            width: 100% !important; 
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
          }
          /* Target the template itself to remove box-shadow and ensure it prints well */
          .invoice-preview-container > div > div { 
            box-shadow: none !important;
            border: none !important; /* Remove borders if templates add them */
            margin: 0 !important; 
            padding: 0 !important; /* Reset padding for print if necessary */
            width: 100% !important; /* Ensure template content uses available space */
            min-height: auto !important; /* Let content flow naturally */
          }
        }
      `}</style>
    </div>
  );
});

InvoicePreview.displayName = 'InvoicePreview';
export default InvoicePreview;
