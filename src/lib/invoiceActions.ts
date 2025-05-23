// src/lib/invoiceActions.ts
"use server";

import { auth, db } from '@/config/firebase';
import type { Invoice, InvoiceItem } from '@/lib/types';
import { collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, getDoc, query, where, getDocs } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

// Helper to ensure Firebase is initialized
const ensureFirebaseInitialized = () => {
  if (!db || !auth) {
    throw new Error("Firebase is not initialized. Configure Firebase properly.");
  }
};

// Helper to get current user ID
const getCurrentUserId = (): string => {
  ensureFirebaseInitialized();
  const currentUser = auth!.currentUser; // auth is checked by ensureFirebaseInitialized
  if (!currentUser) {
    throw new Error("User is not authenticated.");
  }
  return currentUser.uid;
};

export async function addInvoiceAction(invoiceData: Omit<Invoice, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<{ id?: string; error?: string }> {
  try {
    ensureFirebaseInitialized();
    const userId = getCurrentUserId();
    
    const newInvoice: Omit<Invoice, 'id'> = {
      ...invoiceData,
      userId,
      createdAt: serverTimestamp() as any, // Firestore will convert this
      updatedAt: serverTimestamp() as any,
    };

    const docRef = await addDoc(collection(db!, 'invoices'), newInvoice);
    revalidatePath('/invoices');
    return { id: docRef.id };
  } catch (error: any) {
    console.error("Error adding invoice: ", error);
    return { error: error.message || "Failed to add invoice." };
  }
}

export async function updateInvoiceAction(invoiceId: string, invoiceData: Partial<Omit<Invoice, 'id' | 'userId' | 'createdAt'>>): Promise<{ success?: boolean; error?: string }> {
  try {
    ensureFirebaseInitialized();
    const userId = getCurrentUserId();
    const invoiceRef = doc(db!, 'invoices', invoiceId);

    // Optional: Verify ownership before update if not covered by security rules fully
    const invoiceSnap = await getDoc(invoiceRef);
    if (!invoiceSnap.exists() || invoiceSnap.data()?.userId !== userId) {
        return { error: "Invoice not found or access denied." };
    }

    const updatedInvoiceData = {
      ...invoiceData,
      updatedAt: serverTimestamp() as any,
    };
    
    await updateDoc(invoiceRef, updatedInvoiceData);
    revalidatePath('/invoices');
    revalidatePath(`/invoices/${invoiceId}/edit`);
    revalidatePath(`/invoices/${invoiceId}/view`);
    return { success: true };
  } catch (error: any) {
    console.error("Error updating invoice: ", error);
    return { error: error.message || "Failed to update invoice." };
  }
}

export async function deleteInvoiceAction(invoiceId: string): Promise<{ success?: boolean; error?: string }> {
  try {
    ensureFirebaseInitialized();
    const userId = getCurrentUserId();
    const invoiceRef = doc(db!, 'invoices', invoiceId);

    // Optional: Verify ownership
     const invoiceSnap = await getDoc(invoiceRef);
    if (!invoiceSnap.exists() || invoiceSnap.data()?.userId !== userId) {
        return { error: "Invoice not found or access denied." };
    }
    
    await deleteDoc(invoiceRef);
    revalidatePath('/invoices');
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting invoice: ", error);
    return { error: error.message || "Failed to delete invoice." };
  }
}

// Note: Fetching actions (getInvoice, getInvoices) are often better client-side for `onSnapshot`
// But here's how they could look as server actions if needed for SSR/RSC without real-time.

export async function getInvoiceAction(invoiceId: string): Promise<{ invoice?: Invoice; error?: string }> {
  try {
    ensureFirebaseInitialized();
    const userId = getCurrentUserId();
    const invoiceRef = doc(db!, 'invoices', invoiceId);
    const invoiceSnap = await getDoc(invoiceRef);

    if (!invoiceSnap.exists() || invoiceSnap.data()?.userId !== userId) {
      return { error: "Invoice not found or access denied." };
    }
    
    const invoiceData = invoiceSnap.data() as Omit<Invoice, 'id'>;
    // Dates might need conversion if stored as Timestamps and needed as strings
    // For simplicity, assuming they are stored/retrieved in compatible format or handled client-side
    return { invoice: { id: invoiceSnap.id, ...invoiceData } };
  } catch (error: any) {
    console.error("Error fetching invoice: ", error);
    return { error: error.message || "Failed to fetch invoice." };
  }
}

export async function getInvoicesAction(): Promise<{ invoices?: Invoice[]; error?: string }> {
  try {
    ensureFirebaseInitialized();
    const userId = getCurrentUserId();
    const invoicesCol = collection(db!, 'invoices');
    const q = query(invoicesCol, where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    
    const invoices = querySnapshot.docs.map(docSnap => ({
      id: docSnap.id,
      ...(docSnap.data() as Omit<Invoice, 'id'>)
    }));
    
    return { invoices };
  } catch (error: any) {
    console.error("Error fetching invoices: ", error);
    return { error: error.message || "Failed to fetch invoices." };
  }
}
