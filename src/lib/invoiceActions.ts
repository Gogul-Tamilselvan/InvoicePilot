// src/lib/invoiceActions.ts
"use server";

import { auth, db } from '@/config/firebase';
import type { Invoice } from '@/lib/types';
import { collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, getDoc, query, where, getDocs } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

// Helper to ensure Firebase is initialized
const ensureFirebaseInitialized = () => {
  if (!db || !auth) {
    // This error should ideally be caught earlier, during app startup.
    // If actions are called, Firebase should already be initialized.
    console.error("CRITICAL: Firebase not initialized when trying to execute an action.");
    throw new Error("Firebase is not initialized. Configure Firebase properly.");
  }
};


export async function addInvoiceAction(
  invoiceData: Omit<Invoice, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  userId: string
): Promise<{ id?: string; error?: string }> {
  try {
    ensureFirebaseInitialized();
    if (!userId) {
      return { error: "User is not authenticated." };
    }
    
    const newInvoice: Omit<Invoice, 'id'> = {
      ...invoiceData,
      userId, // Use passed userId
      createdAt: serverTimestamp() as any, // Firestore will convert this
      updatedAt: serverTimestamp() as any,
    };

    const docRef = await addDoc(collection(db!, 'invoices'), newInvoice);
    revalidatePath('/invoices');
    revalidatePath('/dashboard'); // Also revalidate dashboard if it shows invoice counts
    return { id: docRef.id };
  } catch (error: any) {
    console.error("Error adding invoice: ", error);
    return { error: error.message || "Failed to add invoice." };
  }
}

export async function updateInvoiceAction(
  invoiceId: string,
  invoiceData: Partial<Omit<Invoice, 'id' | 'userId' | 'createdAt'>>,
  userId: string
): Promise<{ success?: boolean; error?: string }> {
  try {
    ensureFirebaseInitialized();
    if (!userId) {
      return { error: "User is not authenticated." };
    }
    const invoiceRef = doc(db!, 'invoices', invoiceId);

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
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error: any) {
    console.error("Error updating invoice: ", error);
    return { error: error.message || "Failed to update invoice." };
  }
}

export async function deleteInvoiceAction(
  invoiceId: string,
  userId: string
): Promise<{ success?: boolean; error?: string }> {
  try {
    ensureFirebaseInitialized();
    if (!userId) {
      return { error: "User is not authenticated." };
    }
    const invoiceRef = doc(db!, 'invoices', invoiceId);

     const invoiceSnap = await getDoc(invoiceRef);
    if (!invoiceSnap.exists() || invoiceSnap.data()?.userId !== userId) {
        return { error: "Invoice not found or access denied." };
    }
    
    await deleteDoc(invoiceRef);
    revalidatePath('/invoices');
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting invoice: ", error);
    return { error: error.message || "Failed to delete invoice." };
  }
}

export async function getInvoiceAction(invoiceId: string, userId: string): Promise<{ invoice?: Invoice; error?: string }> {
  try {
    ensureFirebaseInitialized();
    if (!userId) {
      return { error: "User is not authenticated." };
    }
    const invoiceRef = doc(db!, 'invoices', invoiceId);
    const invoiceSnap = await getDoc(invoiceRef);

    if (!invoiceSnap.exists() || invoiceSnap.data()?.userId !== userId) {
      return { error: "Invoice not found or access denied." };
    }
    
    const invoiceData = invoiceSnap.data() as Omit<Invoice, 'id'>;
    return { invoice: { id: invoiceSnap.id, ...invoiceData } };
  } catch (error: any) {
    console.error("Error fetching invoice: ", error);
    return { error: error.message || "Failed to fetch invoice." };
  }
}

export async function getInvoicesAction(userId: string): Promise<{ invoices?: Invoice[]; error?: string }> {
  try {
    ensureFirebaseInitialized();
    if (!userId) {
      return { error: "User is not authenticated." };
    }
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
