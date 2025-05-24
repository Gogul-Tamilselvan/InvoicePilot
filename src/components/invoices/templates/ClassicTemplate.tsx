// src/components/invoices/templates/ClassicTemplate.tsx
import type { Invoice } from '@/lib/types';
import { format, parseISO } from 'date-fns';
// Removed: import Image from 'next/image';

interface ClassicTemplateProps {
  invoice: Invoice;
  agencyLogoUrl?: string;
  agencyName?: string;
  agencyAddress?: string;
  agencyContact?: string;
}

export default function ClassicTemplate({
  invoice,
  agencyLogoUrl = "https://placehold.co/120x40.png?text=LogoHere",
  agencyName = "Your Esteemed Travel Agency",
  agencyAddress = "456 Heritage Road, Timeless Town, TT 54321",
  agencyContact = "info@youragency.com | (555) 987-6543",
}: ClassicTemplateProps) {
  return (
    <div className="bg-white p-8 md:p-10 shadow-lg font-serif text-gray-700 w-[210mm] min-h-[297mm] print:shadow-none print:m-0 print:p-0">
      {/* Header */}
      <header className="flex justify-between items-center mb-8 border-b border-gray-300 pb-4">
        {/* Changed from next/image to img */}
        {agencyLogoUrl && (
          <img 
            src={agencyLogoUrl} 
            alt={`${agencyName} Logo`} 
            width={120} 
            height={40}
            style={{ maxWidth: '120px', height: 'auto' }} // Added basic styling for responsive height
          />
        )}
        <h1 className="text-2xl font-bold text-gray-800">INVOICE</h1>
      </header>

      {/* Agency and Client Info */}
      <section className="grid grid-cols-2 gap-6 mb-8">
        <div>
          <h2 className="text-lg font-semibold text-gray-800 mb-1">{agencyName}</h2>
          <p className="text-sm text-gray-600 whitespace-pre-line">{agencyAddress}</p>
          <p className="text-sm text-gray-600">{agencyContact}</p>
        </div>
        <div className="text-right">
          <h3 className="text-md font-semibold text-gray-700 mb-1">BILL TO:</h3>
          <p className="text-sm font-medium text-gray-800">{invoice.client.name}</p>
          <p className="text-sm text-gray-600 whitespace-pre-line">{invoice.client.address}</p>
          <p className="text-sm text-gray-600">{invoice.client.email}</p>
          {invoice.client.phone && <p className="text-sm text-gray-600">{invoice.client.phone}</p>}
        </div>
      </section>
      
      {/* Invoice Meta */}
      <section className="grid grid-cols-3 gap-4 mb-8 border-y border-gray-300 py-3">
        <div>
          <strong className="text-sm text-gray-600 block">Invoice Number:</strong>
          <span className="text-sm text-gray-800">{invoice.invoiceNumber}</span>
        </div>
        <div>
          <strong className="text-sm text-gray-600 block">Invoice Date:</strong>
          <span className="text-sm text-gray-800">{format(parseISO(invoice.invoiceDate), 'dd MMMM yyyy')}</span>
        </div>
        <div>
          <strong className="text-sm text-gray-600 block">Due Date:</strong>
          <span className="text-sm text-gray-800">{format(parseISO(invoice.dueDate), 'dd MMMM yyyy')}</span>
        </div>
      </section>


      {/* Items Table */}
      <section className="mb-8">
        <table className="w-full table-fixed border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border border-gray-300 text-left text-sm font-semibold text-gray-700 w-1/2">Service Description</th>
              <th className="p-2 border border-gray-300 text-center text-sm font-semibold text-gray-700">Qty</th>
              <th className="p-2 border border-gray-300 text-right text-sm font-semibold text-gray-700">Unit Price</th>
              <th className="p-2 border border-gray-300 text-right text-sm font-semibold text-gray-700">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item) => (
              <tr key={item.id}>
                <td className="p-2 border border-gray-300 text-sm text-gray-700">{item.description}</td>
                <td className="p-2 border border-gray-300 text-center text-sm text-gray-700">{item.quantity}</td>
                <td className="p-2 border border-gray-300 text-right text-sm text-gray-700">₹{item.unitPrice.toFixed(2)}</td>
                <td className="p-2 border border-gray-300 text-right text-sm text-gray-700">₹{item.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Totals Section */}
      <section className="flex justify-end mb-8">
        <table className="w-2/5 text-sm">
          <tbody>
            <tr>
              <td className="p-1 text-right font-semibold text-gray-700">Subtotal:</td>
              <td className="p-1 text-right text-gray-800">₹{invoice.subTotal.toFixed(2)}</td>
            </tr>
            {invoice.discountAmount > 0 && (
              <tr>
                <td className="p-1 text-right font-semibold text-gray-700">Discount:</td>
                <td className="p-1 text-right text-gray-800">-₹{invoice.discountAmount.toFixed(2)}</td>
              </tr>
            )}
            {invoice.taxAmount > 0 && (
              <tr>
                <td className="p-1 text-right font-semibold text-gray-700">Tax:</td>
                <td className="p-1 text-right text-gray-800">₹{invoice.taxAmount.toFixed(2)}</td>
              </tr>
            )}
            <tr className="border-t border-gray-400">
              <td className="p-1 pt-2 text-right font-bold text-lg text-gray-800">Total Due:</td>
              <td className="p-1 pt-2 text-right font-bold text-lg text-gray-800">₹{invoice.grandTotal.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* Notes and Payment Terms */}
      {(invoice.notes || invoice.paymentTerms) && (
        <section className="mb-8 text-sm text-gray-600 border-t border-gray-300 pt-4">
          {invoice.paymentTerms && (
            <div className="mb-2">
              <h4 className="font-semibold text-gray-700">Payment Terms:</h4>
              <p className="whitespace-pre-line">{invoice.paymentTerms}</p>
            </div>
          )}
          {invoice.notes && (
            <div>
              <h4 className="font-semibold text-gray-700">Additional Notes:</h4>
              <p className="whitespace-pre-line">{invoice.notes}</p>
            </div>
          )}
        </section>
      )}
      
      <footer className="text-center text-xs text-gray-500 border-t border-gray-300 pt-4 mt-auto">
        <p>Thank you for your patronage.</p>
      </footer>
      <style jsx global>{`
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .print\\:shadow-none { box-shadow: none !important; }
          .print\\:m-0 { margin: 0 !important; }
          .print\\:p-0 { padding: 0 !important; }
        }
      `}</style>
    </div>
  );
}
