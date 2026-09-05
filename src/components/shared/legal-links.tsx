'use client';

import React from 'react';
import Link from 'next/link';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { Loader2, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * APN Shared Legal Discovery Mesh - PUBLISHED ONLY v11.2
 * 
 * Clinical component for resolving published legal instruments from the registry.
 * ENFORCEMENT: Never projects nodes in 'draft' or 'archived' status.
 */

interface LegalLinksProps {
  variant?: 'vertical' | 'horizontal';
  className?: string;
  linkClassName?: string;
}

export function LegalLinks({ variant = 'horizontal', className, linkClassName }: LegalLinksProps) {
  // --- LEGAL INTEGRITY GUARD ---
  // Strictly filter for 'published' status to prevent draft exposure.
  const { data: policies, loading } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'LEGAL'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  if (loading && policies.length === 0) {
    return (
      <div className="flex items-center gap-2 opacity-20">
        <Loader2 className="w-3 h-3 animate-spin" />
        <span className="text-[8px] font-black uppercase tracking-widest">Syncing Mesh</span>
      </div>
    );
  }

  return (
    <div className={cn(
      "flex",
      variant === 'vertical' ? "flex-col space-y-3" : "flex-wrap gap-x-6 gap-y-2",
      className
    )}>
      {policies.map((policy) => (
        <Link 
          key={policy.id} 
          href={`/legal/${policy.slug}`}
          className={cn(
            "text-[9px] font-black uppercase tracking-widest transition-all duration-300",
            variant === 'vertical' 
              ? "text-muted-foreground hover:text-primary flex items-center gap-2 group/link" 
              : "text-muted-foreground/60 hover:text-primary",
            linkClassName
          )}
        >
          {policy.title}
          {variant === 'vertical' && (
            <ShieldCheck className="w-3 h-3 opacity-0 -translate-x-2 group-hover/link:opacity-100 group-hover/link:translate-x-0 transition-all text-primary" />
          )}
        </Link>
      ))}
    </div>
  );
}
