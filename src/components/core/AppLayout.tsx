// src/components/core/AppLayout.tsx
"use client"; // This component uses hooks and context from SidebarProvider

import type { ReactNode } from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
  SidebarRail,
} from '@/components/ui/sidebar';
import Header from './Header';
import SidebarContent from './SidebarContent'; // Import the new SidebarContent

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  // Default to open sidebar, can be controlled by cookie later via SidebarProvider props
  // The SidebarProvider reads cookie by default.
  return (
    <SidebarProvider>
      <Sidebar variant="sidebar" collapsible="icon" side="left">
        <SidebarContent />
      </Sidebar>
      <SidebarRail />
      <SidebarInset className="flex flex-col">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 bg-background">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
