// src/app/signup/page.tsx
import SignupForm from '@/components/auth/SignupForm';
import Image from 'next/image';
import Link from 'next/link';

export default function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-background to-blue-100 p-4 dark:from-background dark:to-blue-900">
      <Link href="/" className="mb-8">
        <Image 
          src="https://placehold.co/180x60.png?text=InvoicePilot" 
          alt="InvoicePilot Logo" 
          width={180} 
          height={60}
          priority
          data-ai-hint="logo brand"
        />
      </Link>
      <SignupForm />
      <footer className="mt-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} InvoicePilot. All rights reserved.
      </footer>
    </div>
  );
}
