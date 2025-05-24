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
      {/* <style jsx global>{`
        .invoice-preview-container > div > div { /* Target the template's root div */
          /* margin: 0 auto; /* Center the template on screen */
        /* }
        @media print {
          .invoice-preview-container {
            padding: 0 !important;
            background-color: transparent !important;
          }
           .invoice-preview-container > div {
            max-width: none !important;
            width: auto !important; /* Let the template define its own width for printing */
          /* }
        }
      `}</style> */}
    </div>
  );
});

InvoicePreview.displayName = 'InvoicePreview';
export default InvoicePreview;
