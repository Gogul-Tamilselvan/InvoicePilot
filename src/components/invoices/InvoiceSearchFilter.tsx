// src/components/invoices/InvoiceSearchFilter.tsx
"use client";

import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

interface InvoiceSearchFilterProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
}

export default function InvoiceSearchFilter({ searchTerm, onSearchChange }: InvoiceSearchFilterProps) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
      <Input
        type="search"
        placeholder="Search by client name or invoice #"
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="pl-10 w-full md:w-1/3"
      />
    </div>
  );
}
