// src/components/shared/LoadingSpinner.tsx
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  className?: string;
  size?: number | string; // Allow string for Tailwind sizes e.g. "h-12 w-12"
  message?: string;
}

export default function LoadingSpinner({ className, size = 48, message }: LoadingSpinnerProps) {
  const sizeClass = typeof size === 'string' ? size : '';
  const iconSize = typeof size === 'number' ? size : undefined;

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <Loader2
        className={cn('animate-spin text-primary', sizeClass, className)}
        size={iconSize}
        aria-label="Loading..."
      />
      {message && <p className="text-muted-foreground">{message}</p>}
    </div>
  );
}
