'use client';

import Link from 'next/link';
import { Home, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * APN Global 404 Node - CONTEXT AWARE v2.0
 */
export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-6">
      <div className="text-center space-y-8 max-w-md animate-fade-in-up">
        <h1 className="text-9xl font-black tracking-tighter text-primary/10 select-none">404</h1>
        <div className="space-y-3">
          <h2 className="text-3xl font-black tracking-tight uppercase font-headline">Node Not Found</h2>
          <p className="text-muted-foreground font-medium leading-relaxed">
            The requested technical discovery path does not exist in the active production registry.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
           <Button variant="outline" className="w-full sm:w-auto h-12 px-8 rounded-xl gap-2 font-black uppercase text-[10px]" onClick={() => window.history.back()}>
              <ArrowLeft className="w-4 h-4" /> Go Back
           </Button>
           <Link href="/" className="w-full sm:w-auto">
             <Button className="w-full h-12 px-10 rounded-xl gap-2 font-black uppercase text-[10px] shadow-2xl">
                <Home className="w-4 h-4" /> Return to Home
             </Button>
           </Link>
        </div>
      </div>
    </div>
  );
}
