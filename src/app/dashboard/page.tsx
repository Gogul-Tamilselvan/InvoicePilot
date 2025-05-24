// src/app/dashboard/page.tsx
import AuthenticatedPageWrapper from '@/components/core/AuthenticatedPageWrapper';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { FileText, PlusSquare, BarChart3 } from 'lucide-react';
import Image from 'next/image';

export default function DashboardPage() {
  // In a real app, you might fetch summary data here (e.g., total invoices, upcoming due dates)
  const stats = [
    { title: "Total Invoices", value: "0", icon: FileText, link: "/invoices", linkText: "View All" },
    { title: "Outstanding Amount", value: "₹0.00", icon: BarChart3, link: "/reports", linkText: "View Reports (Coming Soon)", disabled: true },
  ];

  return (
    <AuthenticatedPageWrapper>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="lg:col-span-2 bg-gradient-to-r from-primary to-blue-500 text-primary-foreground shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl">Welcome to InvoicePilot!</CardTitle>
              <CardDescription className="text-blue-100">
                Manage your travel agency invoices efficiently. Create, track, and send professional invoices with ease.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <p className="text-sm max-w-md">
                Ready to get started? Create your first invoice or explore your existing ones.
              </p>
              <Link href="/invoices/new" legacyBehavior passHref>
                <Button variant="secondary" size="lg" className="shrink-0 bg-primary-foreground text-primary hover:bg-primary-foreground/90">
                  <PlusSquare className="mr-2 h-5 w-5" />
                  Create New Invoice
                </Button>
              </Link>
            </CardContent>
          </Card>

          {stats.map((stat) => (
            <Card key={stat.title} className="shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <stat.icon className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <Link href={stat.link} legacyBehavior passHref>
                  <Button variant="link" className={`p-0 h-auto text-xs text-muted-foreground ${stat.disabled ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={stat.disabled}>
                    {stat.linkText}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <Link href="/invoices" passHref legacyBehavior>
              <Button variant="outline" className="w-full justify-start text-left h-auto py-3">
                <FileText className="mr-3 h-5 w-5 text-primary" />
                <div>
                  <p className="font-semibold">View All Invoices</p>
                  <p className="text-xs text-muted-foreground">Browse and manage your invoice history.</p>
                </div>
              </Button>
            </Link>
            <Link href="/invoices/new" passHref legacyBehavior>
             <Button variant="outline" className="w-full justify-start text-left h-auto py-3">
                <PlusSquare className="mr-3 h-5 w-5 text-primary" />
                 <div>
                  <p className="font-semibold">Create New Invoice</p>
                  <p className="text-xs text-muted-foreground">Start drafting a new invoice for a client.</p>
                </div>
              </Button>
            </Link>
             <Button variant="outline" className="w-full justify-start text-left h-auto py-3 opacity-50 cursor-not-allowed" disabled>
                <Image src="https://placehold.co/20x20/7986CB/FFFFFF.png?text=T" alt="Templates Icon" width={20} height={20} className="mr-3 rounded-sm" data-ai-hint="template gallery" />
                 <div>
                  <p className="font-semibold">Manage Templates</p>
                  <p className="text-xs text-muted-foreground">Customize your invoice templates (Coming Soon).</p>
                </div>
              </Button>
          </CardContent>
        </Card>
      </div>
    </AuthenticatedPageWrapper>
  );
}
