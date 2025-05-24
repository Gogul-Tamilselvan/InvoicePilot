// src/components/invoices/templates/ModernTemplate.tsx
import type { Invoice } from '@/lib/types';
import { format, parseISO } from 'date-fns';
// Removed: import Image from 'next/image';

interface ModernTemplateProps {
  invoice: Invoice;
  agencyLogoUrl?: string;
  agencyName?: string;
  agencyAddress?: string;
  agencyContact?: string;
}

export default function ModernTemplate({
  invoice,
  agencyLogoUrl = "https://placehold.co/150x50.png?text=YourLogo",
  agencyName = "Your Travel Agency",
  agencyAddress = "123 Travel Lane, Wanderlust City, TR 90210",
  agencyContact = "contact@youragency.com | (555) 123-4567",
}: ModernTemplateProps) {
  return (
    <div className="bg-white p-8 md:p-12 shadow-lg font-sans text-gray-800 w-[210mm] min-h-[297mm] print:shadow-none print:m-0 print:p-0">
      {/* Header */}
      <header className="flex justify-between items-start mb-10 border-b-2 border-primary pb-6">
        <div>
          {/* Changed from next/image to img */}
          {agencyLogoUrl && (
            <img 
              src={agencyLogoUrl} 
              alt={`${agencyName} Logo`} 
              width={150} 
              height={50} 
              className="mb-2" 
              style={{ maxWidth: '150px', height: 'auto' }} // Added basic styling for responsive height
            />
          )}
          <h1 className="text-3xl font-bold text-primary">{agencyName}</h1>
          <p className="text-sm text-gray-600">{agencyAddress}</p>
          <p className="text-sm text-gray-600">{agencyContact}</p>
        </div>
        <div className="text-right">
          <h2 className="text-4xl font-semibold text-gray-700 mb-1">INVOICE</h2>
          <p className="text-lg text-gray-500">{invoice.invoiceNumber}</p>
        </div>
      </header>

      {/* Invoice Info and Client Info */}
      <section className="grid md:grid-cols-2 gap-8 mb-10">
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Billed To:</h3>
          <p className="text-lg font-medium text-gray-700">{invoice.client.name}</p>
          <p className="text-gray-600">{invoice.client.address}</p>
          <p className="text-gray-600">{invoice.client.email}</p>
          {invoice.client.phone && <p className="text-gray-600">{invoice.client.phone}</p>}
        </div>
        <div className="text-right md:text-left">
          <div className="mb-2">
            <span className="font-semibold text-gray-600">Invoice Date: </span>
            <span className="text-gray-700">{format(parseISO(invoice.invoiceDate), 'MMMM dd, yyyy')}</span>
          </div>
          <div>
            <span className="font-semibold text-gray-600">Due Date: </span>
            <span className="text-gray-700">{format(parseISO(invoice.dueDate), 'MMMM dd, yyyy')}</span>
          </div>
        </div>
      </section>

      {/* Items Table */}
      <section className="mb-10">
        <table className="w-full table-auto">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3 font-semibold text-gray-600 uppercase">Description</th>
              <th className="p-3 font-semibold text-gray-600 uppercase text-center">Quantity</th>
              <th className="p-3 font-semibold text-gray-600 uppercase text-right">Unit Price</th>
              <th className="p-3 font-semibold text-gray-600 uppercase text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item) => (
              <tr key={item.id} className="border-b border-gray-200">
                <td className="p-3 text-gray-700">{item.description}</td>
                <td className="p-3 text-gray-700 text-center">{item.quantity}</td>
                <td className="p-3 text-gray-700 text-right">₹{item.unitPrice.toFixed(2)}</td>
                <td className="p-3 text-gray-700 text-right">₹{item.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Totals Section */}
      <section className="flex justify-end mb-10">
        <div className="w-full md:w-1/2 lg:w-1/3 space-y-2">
          <div className="flex justify-between">
            <span className="font-semibold text-gray-600">Subtotal:</span>
            <span className="text-gray-700">₹{invoice.subTotal.toFixed(2)}</span>
          </div>
          {invoice.discountAmount > 0 && (
            <div className="flex justify-between">
              <span className="font-semibold text-gray-600">Discount:</span>
              <span className="text-gray-700">-₹{invoice.discountAmount.toFixed(2)}</span>
            </div>
          )}
          {invoice.taxAmount > 0 && (
            <div className="flex justify-between">
              <span className="font-semibold text-gray-600">Tax:</span>
              <span className="text-gray-700">₹{invoice.taxAmount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between border-t-2 border-primary pt-2 mt-2">
            <span className="text-xl font-bold text-primary">Grand Total:</span>
            <span className="text-xl font-bold text-primary">₹{invoice.grandTotal.toFixed(2)}</span>
          </div>
        </div>
      </section>

      {/* Notes and Payment Terms */}
      {(invoice.notes || invoice.paymentTerms) && (
        <section className="mb-10 p-4 bg-gray-50 rounded-md">
          {invoice.notes && (
            <div className="mb-3">
              <h4 className="font-semibold text-gray-600 mb-1">Notes:</h4>
              <p className="text-sm text-gray-600 whitespace-pre-line">{invoice.notes}</p>
            </div>
          )}
          {invoice.paymentTerms && (
            <div>
              <h4 className="font-semibold text-gray-600 mb-1">Payment Terms:</h4>
              <p className="text-sm text-gray-600 whitespace-pre-line">{invoice.paymentTerms}</p>
            </div>
          )}
        </section>
      )}

      {/* Footer */}
      <footer className="text-center text-sm text-gray-500 border-t pt-4">
        <p>Thank you for choosing {agencyName}!</p>
        <p>If you have any questions, please contact us at {agencyContact.split('|')[0].trim()}.</p>
      </footer>
       <style jsx global>{`
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .print\\:shadow-none { box-shadow: none !important; }
          .print\\:m-0 { margin: 0 !important; }
          .print\\:p-0 { padding: 0 !important; }
          /* Add any other print-specific styles here */
        }
      `}</style>
    </div>
  );
}
