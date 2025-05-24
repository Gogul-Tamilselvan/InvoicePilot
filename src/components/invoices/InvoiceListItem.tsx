// src/components/invoices/InvoiceListItem.tsx
"use client";

import type { Invoice } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Eye, FilePenLine, Trash2, MoreVertical, Download } from 'lucide-react';
import Link from 'next/link';
import { format, parseISO } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { deleteInvoiceAction } from '@/lib/invoiceActions';
import { useState } from 'react';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import { useAuth } from '@/hooks/useAuth'; // Import useAuth

interface InvoiceListItemProps {
  invoice: Invoice;
}

export default function InvoiceListItem({ invoice }: InvoiceListItemProps) {
  const { toast } = useToast();
  const { userId } = useAuth(); // Get userId
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!userId) {
      toast({ variant: "destructive", title: "Authentication Error", description: "User not authenticated. Please log in again." });
      setIsDeleting(false);
      setIsConfirmOpen(false);
      return;
    }
    setIsDeleting(true);
    const result = await deleteInvoiceAction(invoice.id!, userId); // Pass userId
    if (result.success) {
      toast({ title: "Invoice Deleted", description: `Invoice ${invoice.invoiceNumber} has been deleted.` });
      // Real-time updates should handle UI removal. Revalidation is done by server action.
    } else {
      toast({ variant: "destructive", title: "Error", description: result.error });
    }
    setIsDeleting(false);
    setIsConfirmOpen(false);
  };
  
  const invoiceStatus = invoice.status || 'draft';
  const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    paid: "default", 
    sent: "secondary",
    draft: "outline",
    overdue: "destructive",
  };


  return (
    <>
      <Card className="shadow-md hover:shadow-lg transition-shadow duration-200">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-lg">
                <Link href={`/invoices/${invoice.id}/view`} className="hover:text-primary transition-colors">
                  {invoice.invoiceNumber}
                </Link>
              </CardTitle>
              <CardDescription>To: {invoice.client.name}</CardDescription>
            </div>
             <Badge variant={statusColors[invoiceStatus]} className="capitalize">{invoiceStatus}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Invoice Date:</span>
            <span>{format(parseISO(invoice.invoiceDate), 'MMM dd, yyyy')}</span>
          </div>
          <div className="flex justify-between">
            <span>Due Date:</span>
            <span>{format(parseISO(invoice.dueDate), 'MMM dd, yyyy')}</span>
          </div>
          <div className="flex justify-between font-semibold text-base">
            <span>Amount:</span>
            <span>₹{invoice.grandTotal.toFixed(2)}</span>
          </div>
           <div className="text-xs text-muted-foreground">Template: <span className="capitalize">{invoice.templateId}</span></div>
        </CardContent>
        <CardFooter className="flex justify-end gap-2">
          <Link href={`/invoices/${invoice.id}/view`} passHref legacyBehavior>
            <Button variant="outline" size="sm"><Eye className="mr-2 h-4 w-4" />View</Button>
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <Link href={`/invoices/${invoice.id}/edit`} passHref legacyBehavior><DropdownMenuItem><FilePenLine className="mr-2 h-4 w-4" />Edit</DropdownMenuItem></Link>
              <Link href={`/invoices/${invoice.id}/view`} passHref legacyBehavior><DropdownMenuItem><Download className="mr-2 h-4 w-4" />Download PDF</DropdownMenuItem></Link>
              <DropdownMenuItem onClick={() => setIsConfirmOpen(true)} className="text-destructive focus:text-destructive-foreground focus:bg-destructive/90">
                <Trash2 className="mr-2 h-4 w-4" />Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardFooter>
      </Card>
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete Invoice"
        description={`Are you sure you want to delete invoice ${invoice.invoiceNumber}? This action cannot be undone.`}
        isPerformingAction={isDeleting}
      />
    </>
  );
}
