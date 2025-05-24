import type { Timestamp } from 'firebase/firestore';

export interface Client {
  name: string;
  address: string;
  email: string;
  phone?: string;
}

export interface InvoiceItem {
  id: string; // for react keys, typically uuid
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export type InvoiceTemplateId = "modern" | "classic" | "minimalist";

export interface InvoiceTemplate {
  id: InvoiceTemplateId;
  name: string;
}

export interface Invoice {
  id?: string; // Firestore document ID
  userId: string; // Firebase Auth User UID
  invoiceNumber: string;
  invoiceDate: string; // ISO string e.g. "2023-10-26"
  dueDate: string;     // ISO string e.g. "2023-11-25"
  client: Client;
  items: InvoiceItem[];
  subTotal: number;
  discountAmount: number; // Fixed amount for discount
  taxAmount: number; // Fixed amount for tax
  grandTotal: number;
  paymentTerms?: string;
  notes?: string;
  templateId: InvoiceTemplateId;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  status?: 'draft' | 'sent' | 'paid' | 'overdue'; // Optional status

  // Agency Details
  agencyName?: string;
  agencyAddress?: string;
  agencyContact?: string;
  agencyLogoUrl?: string;
}
