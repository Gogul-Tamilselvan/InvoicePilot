// src/components/invoices/InvoiceForm.tsx
"use client";

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Invoice, InvoiceItem, Client, InvoiceTemplateId } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Trash2, PlusCircle, Loader2, Building } from 'lucide-react'; // Removed Calculator
import { useEffect, useMemo, useState } from 'react';
import { addInvoiceAction, updateInvoiceAction } from '@/lib/invoiceActions';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

const LOCAL_STORAGE_AGENCY_KEY = "invoicePilotUserAgencyDetails";

const invoiceItemSchema = z.object({
  id: z.string().optional(),
  description: z.string().min(1, "Description is required."),
  quantity: z.number().min(0.01, "Quantity must be positive."),
  unitPrice: z.number().min(0, "Unit price cannot be negative."),
  total: z.number(),
});

const clientSchema = z.object({
  name: z.string().min(1, "Client name is required."),
  address: z.string().min(1, "Client address is required."),
  email: z.string().email("Invalid email address."),
  phone: z.string().optional(),
});

const agencyDetailsSchema = z.object({
  agencyName: z.string().optional(),
  agencyAddress: z.string().optional(),
  agencyContact: z.string().optional(),
  agencyLogoUrl: z.string().url({ message: "Please enter a valid URL for the logo." }).optional().or(z.literal('')),
});

const invoiceFormSchema = z.object({
  invoiceNumber: z.string().min(1, "Invoice number is required."),
  invoiceDate: z.string().refine(val => !isNaN(Date.parse(val)), { message: "Invalid invoice date" }),
  dueDate: z.string().refine(val => !isNaN(Date.parse(val)), { message: "Invalid due date" }),
  client: clientSchema,
  items: z.array(invoiceItemSchema).min(1, "At least one item is required."),
  paymentTerms: z.string().optional(),
  notes: z.string().optional(),
  templateId: z.enum(["modern", "classic", "minimalist"]),
  discountAmount: z.number().min(0, "Discount cannot be negative.").optional().default(0),
  taxAmount: z.number().min(0, "Tax cannot be negative.").optional().default(0),
}).merge(agencyDetailsSchema); // Merge agency details into the main schema

type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;

interface InvoiceFormProps {
  invoice?: Invoice;
  invoiceCount?: number;
}

const defaultInvoiceNumber = (count?: number) => `INV-${new Date().getFullYear()}-${String((count || 0) + 1).padStart(4, '0')}`;

export default function InvoiceForm({ invoice, invoiceCount }: InvoiceFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { userId } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const hardcodedDefaultAgencyDetails = {
    agencyName: "Your Awesome Travel Agency",
    agencyAddress: "123 Main St, Anytown, USA\nCountry",
    agencyContact: "contact@example.com | (555) 123-4567",
    agencyLogoUrl: "https://placehold.co/150x50.png?text=YourLogo",
  };

  const defaultValues = useMemo(() => {
    // For existing invoices, use their data.
    if (invoice) {
      return {
        invoiceNumber: invoice.invoiceNumber,
        invoiceDate: format(parseISO(invoice.invoiceDate), 'yyyy-MM-dd'),
        dueDate: format(parseISO(invoice.dueDate), 'yyyy-MM-dd'),
        client: invoice.client,
        items: invoice.items.map(item => ({ ...item, id: item.id || crypto.randomUUID() })),
        paymentTerms: invoice.paymentTerms || '',
        notes: invoice.notes || '',
        templateId: invoice.templateId || 'modern',
        discountAmount: invoice.discountAmount || 0,
        taxAmount: invoice.taxAmount || 0,
        agencyName: invoice.agencyName || hardcodedDefaultAgencyDetails.agencyName,
        agencyAddress: invoice.agencyAddress || hardcodedDefaultAgencyDetails.agencyAddress,
        agencyContact: invoice.agencyContact || hardcodedDefaultAgencyDetails.agencyContact,
        agencyLogoUrl: invoice.agencyLogoUrl || hardcodedDefaultAgencyDetails.agencyLogoUrl,
      };
    }

    // For new invoices, start with hardcoded defaults. localStorage will override these in useEffect.
    return {
      invoiceNumber: defaultInvoiceNumber(invoiceCount),
      invoiceDate: format(new Date(), 'yyyy-MM-dd'),
      dueDate: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
      client: { name: '', address: '', email: '', phone: '' },
      items: [{ id: crypto.randomUUID(), description: '', quantity: 1, unitPrice: 0, total: 0 }],
      paymentTerms: '',
      notes: '',
      templateId: 'modern' as InvoiceTemplateId,
      discountAmount: 0,
      taxAmount: 0,
      ...hardcodedDefaultAgencyDetails, // Apply hardcoded defaults for agency details
    };
  }, [invoice, invoiceCount, hardcodedDefaultAgencyDetails]);
  

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues,
  });

  // Effect to load agency details from localStorage for NEW invoices
  useEffect(() => {
    if (!invoice && typeof window !== 'undefined') { // Only for new invoices and on client-side
      const savedAgencyDetailsString = localStorage.getItem(LOCAL_STORAGE_AGENCY_KEY);
      if (savedAgencyDetailsString) {
        try {
          const savedAgencyDetails = JSON.parse(savedAgencyDetailsString);
          // Set form values, falling back to existing defaults if a specific field isn't in localStorage
          form.setValue('agencyName', savedAgencyDetails.agencyName || defaultValues.agencyName);
          form.setValue('agencyAddress', savedAgencyDetails.agencyAddress || defaultValues.agencyAddress);
          form.setValue('agencyContact', savedAgencyDetails.agencyContact || defaultValues.agencyContact);
          form.setValue('agencyLogoUrl', savedAgencyDetails.agencyLogoUrl || defaultValues.agencyLogoUrl);
        } catch (error) {
          console.error("Failed to parse agency details from localStorage:", error);
        }
      }
    }
  }, [invoice, form, defaultValues]); // Rerun if invoice, form, or defaultValues (for fallbacks) change


  const { fields, append, remove } = useFieldArray({ // Removed 'update' as it was unused
    control: form.control,
    name: "items",
    keyName: "fieldId",
  });

  const watchedItems = form.watch('items');
  const watchedDiscount = form.watch('discountAmount') || 0;
  const watchedTax = form.watch('taxAmount') || 0;

  const subTotal = useMemo(() => watchedItems.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0), [watchedItems]);
  const grandTotal = useMemo(() => subTotal - watchedDiscount + watchedTax, [subTotal, watchedDiscount, watchedTax]);

  useEffect(() => {
    watchedItems.forEach((item, index) => {
      const currentTotal = item.quantity * item.unitPrice;
      if (item.total !== currentTotal) {
        form.setValue(`items.${index}.total`, currentTotal, { shouldValidate: true });
      }
    });
  }, [watchedItems, form]);


  const onSubmit = async (data: InvoiceFormValues) => {
    setIsLoading(true);
    if (!userId) {
      toast({ variant: "destructive", title: "Authentication Error", description: "User not authenticated. Please log in again." });
      setIsLoading(false);
      return;
    }

    const currentSubTotal = data.items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
    const currentGrandTotal = currentSubTotal - (data.discountAmount || 0) + (data.taxAmount || 0);

    const processedData: Omit<Invoice, 'id' | 'userId' | 'createdAt' | 'updatedAt'> = {
      invoiceNumber: data.invoiceNumber,
      invoiceDate: data.invoiceDate,
      dueDate: data.dueDate,
      client: data.client,
      items: data.items.map(item => ({ ...item, total: item.quantity * item.unitPrice })),
      paymentTerms: data.paymentTerms,
      notes: data.notes,
      templateId: data.templateId,
      discountAmount: data.discountAmount,
      taxAmount: data.taxAmount,
      agencyName: data.agencyName,
      agencyAddress: data.agencyAddress,
      agencyContact: data.agencyContact,
      agencyLogoUrl: data.agencyLogoUrl === "" ? undefined : data.agencyLogoUrl,
      subTotal: currentSubTotal,
      grandTotal: currentGrandTotal,
    };

    try {
      let result;
      if (invoice?.id) {
        result = await updateInvoiceAction(invoice.id, processedData, userId);
      } else {
        result = await addInvoiceAction(processedData, userId);
      }

      if (result.error) {
        toast({ variant: "destructive", title: "Error", description: result.error });
      } else {
        toast({ title: `Invoice ${invoice?.id ? 'Updated' : 'Created'}`, description: "Successfully saved the invoice." });
        
        // Save agency details to localStorage on successful save
        if (typeof window !== 'undefined') {
          const agencyDetailsToSave = {
            agencyName: data.agencyName,
            agencyAddress: data.agencyAddress,
            agencyContact: data.agencyContact,
            agencyLogoUrl: data.agencyLogoUrl,
          };
          localStorage.setItem(LOCAL_STORAGE_AGENCY_KEY, JSON.stringify(agencyDetailsToSave));
        }
        
        router.push(result.id ? `/invoices/${result.id}/view` : '/invoices');
      }
    } catch (error: any) {
      toast({ variant: "destructive", title: "Submission Error", description: error.message || "An unexpected error occurred." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl">{invoice ? 'Edit Invoice' : 'Create New Invoice'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Invoice Details */}
            <div className="grid md:grid-cols-3 gap-6">
              <FormField control={form.control} name="invoiceNumber" render={({ field }) => (
                <FormItem>
                  <FormLabel>Invoice Number</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="invoiceDate" render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Invoice Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                          {field.value ? format(parseISO(field.value), "PPP") : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="single" selected={field.value ? parseISO(field.value) : undefined} onSelect={(date) => field.onChange(date ? format(date, 'yyyy-MM-dd') : '')} initialFocus />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="dueDate" render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Due Date</FormLabel>
                   <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                          {field.value ? format(parseISO(field.value), "PPP") : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="single" selected={field.value ? parseISO(field.value) : undefined} onSelect={(date) => field.onChange(date ? format(date, 'yyyy-MM-dd') : '')} initialFocus />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            {/* Your Agency Details */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Building className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">Your Agency Details</CardTitle>
                </div>
                <FormDescription>These details will appear on the invoice PDF. They will be remembered for your next new invoice.</FormDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField control={form.control} name="agencyName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Agency Name</FormLabel>
                    <FormControl><Input placeholder="Your Awesome Travel Agency" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="agencyAddress" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Agency Address</FormLabel>
                    <FormControl><Textarea placeholder="123 Main St, Anytown, USA&#10;Country" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField control={form.control} name="agencyContact" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Agency Contact (Email/Phone)</FormLabel>
                      <FormControl><Input placeholder="contact@example.com | (555) 123-4567" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="agencyLogoUrl" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Agency Logo URL (Optional)</FormLabel>
                      <FormControl><Input type="url" placeholder="https://your-logo-url.com/logo.png" {...field} /></FormControl>
                      <FormDescription>Link to your agency's logo image.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </CardContent>
            </Card>

            {/* Client Details */}
            <Card>
              <CardHeader><CardTitle className="text-lg">Client Information</CardTitle></CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-6">
                <FormField control={form.control} name="client.name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Client Name</FormLabel>
                    <FormControl><Input placeholder="Traveler Co." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="client.email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Client Email</FormLabel>
                    <FormControl><Input type="email" placeholder="contact@traveler.com" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="client.address" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Client Address</FormLabel>
                    <FormControl><Textarea placeholder="123 Adventure Ave, Wanderlust City, WL 45678" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="client.phone" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Client Phone (Optional)</FormLabel>
                    <FormControl><Input type="tel" placeholder="+1-555-TRIP" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </CardContent>
            </Card>

            {/* Invoice Items */}
            <div>
              <h3 className="text-lg font-medium mb-2">Invoice Items</h3>
              {fields.map((item, index) => (
                <Card key={item.fieldId} className="mb-4 p-4 space-y-3 shadow-sm">
                  <div className="grid md:grid-cols-[3fr_1fr_1fr_1fr_auto] gap-3 items-end">
                    <FormField control={form.control} name={`items.${index}.description`} render={({ field }) => (
                      <FormItem>
                        {index === 0 && <FormLabel>Description</FormLabel>}
                        <FormControl><Input placeholder="Flight Ticket" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name={`items.${index}.quantity`} render={({ field }) => (
                      <FormItem>
                        {index === 0 && <FormLabel>Quantity</FormLabel>}
                        <FormControl><Input type="number" step="0.01" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name={`items.${index}.unitPrice`} render={({ field }) => (
                      <FormItem>
                        {index === 0 && <FormLabel>Unit Price (₹)</FormLabel>}
                        <FormControl><Input type="number" step="0.01" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                     <FormItem>
                      {index === 0 && <FormLabel>Total (₹)</FormLabel>}
                      <Input type="number" value={(watchedItems[index]?.quantity * watchedItems[index]?.unitPrice || 0).toFixed(2)} readOnly disabled className="bg-muted/50" />
                    </FormItem>
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="text-destructive hover:bg-destructive/10">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
              <Button type="button" variant="outline" onClick={() => append({ id: crypto.randomUUID(), description: '', quantity: 1, unitPrice: 0, total: 0 })}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Item
              </Button>
            </div>

            {/* Totals */}
            <div className="grid md:grid-cols-3 gap-6 items-end pt-6 border-t">
                <div></div> {/* Spacer */}
                <div className="md:col-span-2 space-y-2">
                    <div className="flex justify-between items-center">
                        <FormLabel>Subtotal</FormLabel>
                        <span className="font-semibold text-lg">₹{subTotal.toFixed(2)}</span>
                    </div>
                    <FormField control={form.control} name="discountAmount" render={({ field }) => (
                        <FormItem className="flex justify-between items-center">
                            <FormLabel>Discount (₹)</FormLabel>
                            <FormControl><Input type="number" step="0.01" className="w-32 text-right" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} placeholder="0.00" /></FormControl>
                            <FormMessage/>
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="taxAmount" render={({ field }) => (
                         <FormItem className="flex justify-between items-center">
                            <FormLabel>Tax (₹)</FormLabel>
                            <FormControl><Input type="number" step="0.01" className="w-32 text-right" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} placeholder="0.00" /></FormControl>
                             <FormMessage/>
                        </FormItem>
                    )} />
                    <div className="flex justify-between items-center border-t pt-2 mt-2">
                        <FormLabel className="text-xl font-bold">Grand Total</FormLabel>
                        <span className="font-bold text-2xl text-primary">₹{grandTotal.toFixed(2)}</span>
                    </div>
                </div>
            </div>

            {/* Payment Terms, Notes, Template */}
            <div className="grid md:grid-cols-2 gap-6">
              <FormField control={form.control} name="paymentTerms" render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Terms</FormLabel>
                  <FormControl><Textarea placeholder="e.g., Net 30 days" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="notes" render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl><Textarea placeholder="e.g., Thank you for your business!" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
             <FormField control={form.control} name="templateId" render={({ field }) => (
              <FormItem>
                <FormLabel>Invoice Template</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a template" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="modern">Modern</SelectItem>
                    <SelectItem value="classic">Classic</SelectItem>
                    <SelectItem value="minimalist">Minimalist</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
          </CardContent>
          <CardFooter className="border-t pt-6">
            <Button type="submit" className="w-full md:w-auto" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {invoice ? 'Save Changes' : 'Create Invoice'}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()} className="ml-auto w-full md:w-auto">
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}

    