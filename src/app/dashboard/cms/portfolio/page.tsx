'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

/**
 * APN Portfolio Page Redirect Node
 * 
 * Clinical redirection to the specialized Portfolio Architect hub to ensure 
 * consistent architectural management of the discovery mesh.
 */
export default function PortfolioCmsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/settings/portfolio-architect');
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center p-24 space-y-4">
      <Loader2 className="w-12 h-12 text-primary animate-spin" />
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Redirecting to Portfolio Architect...</p>
    </div>
  );
}
