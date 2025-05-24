// src/components/invoices/templates/MinimalistTemplate.tsx
import type { Invoice } from '@/lib/types';
import { format, parseISO } from 'date-fns';

interface MinimalistTemplateProps {
  invoice: Invoice;
  agencyName?: string;
}

export default function MinimalistTemplate({
  invoice,
  agencyName = "Travel Services Co.",
}: MinimalistTemplateProps) {
  return (
    <div className="bg-white p-6 md:p-8 font-mono text-xs text-gray-900 w-[210mm] min-h-[297mm] print:shadow-none print:m-0 print:p-0">
      <header className="mb-6">
        <h1 className="text-xl font-bold tracking-wider uppercase">{agencyName}</h1>
        <p>INVOICE</p>
      </header>

      <section className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <p className="font-semibold">TO:</p>
          <p>{invoice.client.name}</p>
          <p className="whitespace-pre-line">{invoice.client.address}</p>
          <p>{invoice.client.email}</p>
          {invoice.client.phone && <p>{invoice.client.phone}</p>}
        </div>
        <div className="text-right">
          <p><span className="font-semibold">INVOICE #:</span> {invoice.invoiceNumber}</p>
          <p><span className="font-semibold">DATE:</span> {format(parseISO(invoice.invoiceDate), 'yyyy-MM-dd')}</p>
          <p><span className="font-semibold">DUE:</span> {format(parseISO(invoice.dueDate), 'yyyy-MM-dd')}</p>
        </div>
      </section>

      <section className="mb-6">
        <div className="grid grid-cols-[4fr_1fr_1fr_1fr] gap-1 border-b border-black pb-1 mb-1 font-semibold">
          <p>ITEM</p>
          <p className="text-center">QTY</p>
          <p className="text-right">PRICE</p>
          <p className="text-right">TOTAL</p>
        </div>
        {invoice.items.map((item) => (
          <div key={item.id} className="grid grid-cols-[4fr_1fr_1fr_1fr] gap-1 py-0.5">
            <p>{item.description}</p>
            <p className="text-center">{item.quantity}</p>
            <p className="text-right">₹{item.unitPrice.toFixed(2)}</p>
            <p className="text-right">₹{item.total.toFixed(2)}</p>
          </div>
        ))}
      </section>

      <section className="flex justify-end mb-6">
        <div className="w-1/2 space-y-1">
          <div className="flex justify-between">
            <p>SUBTOTAL:</p>
            <p>₹{invoice.subTotal.toFixed(2)}</p>
          </div>
          {invoice.discountAmount > 0 && (
            <div className="flex justify-between">
              <p>DISCOUNT:</p>
              <p>-₹{invoice.discountAmount.toFixed(2)}</p>
            </div>
          )}
          {invoice.taxAmount > 0 && (
            <div className="flex justify-between">
              <p>TAX:</p>
              <p>₹{invoice.taxAmount.toFixed(2)}</p>
            </div>
          )}
          <div className="flex justify-between border-t border-black pt-1 font-bold text-sm">
            <p>TOTAL DUE:</p>
            <p>₹{invoice.grandTotal.toFixed(2)}</p>
          </div>
        </div>
      </section>

      {(invoice.notes || invoice.paymentTerms) && (
        <section className="mb-6 border-t border-dashed border-gray-400 pt-3">
          {invoice.paymentTerms && (
            <div className="mb-2">
              <p className="font-semibold">TERMS:</p>
              <p className="whitespace-pre-line">{invoice.paymentTerms}</p>
            </div>
          )}
          {invoice.notes && (
            <div>
              <p className="font-semibold">NOTES:</p>
              <p className="whitespace-pre-line">{invoice.notes}</p>
            </div>
          )}
        </section>
      )}

      <footer className="text-center text-gray-600 pt-4 mt-auto">
        <p>--- THANK YOU ---</p>
      </footer>
      {/* <style jsx global>{`
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .print\\:shadow-none { box-shadow: none !important; }
          .print\\:m-0 { margin: 0 !important; }
          .print\\:p-0 { padding: 0 !important; }
          @page { 
            size: A4; 
            margin: 1cm;
          }
        }
      `}</style> */}
    </div>
  );
}
