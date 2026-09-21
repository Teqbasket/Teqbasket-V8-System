'use client';

import React, { useMemo } from 'react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { BlockRenderer } from './block-renderer';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * APN Block Ingestion Mesh
 * 
 * Clinical discovery node for resolving and projecting blocks assigned to 
 * a specific public viewport. Enforces 'published' status for data isolation.
 */

interface BlockRegistryMeshProps {
  page: 'HOME' | 'ABOUT' | 'TEAM' | 'SERVICES' | 'INDUSTRIES' | 'PRICING' | 'PORTFOLIO';
  className?: string;
}

export function BlockRegistryMesh({ page, className }: BlockRegistryMeshProps) {
  // --- REGISTRY HANDSHAKE ---
  // We fetch all published blocks and filter client-side to ensure maximum 
  // index resilience and zero-latency transition between pages.
  const { data: allBlocks, loading } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'BLOCK'),
    where('status', '==', 'published'),
    where('isDeleted', '==', false)
  ]);

  const pageBlocks = useMemo(() => {
    return allBlocks
      .filter(b => b.metadata?.pageAssignment === page)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [allBlocks, page]);

  if (loading && allBlocks.length === 0) return null; // Silent load to preserve layout integrity

  if (pageBlocks.length === 0) return null;

  return (
    <div className={cn("space-y-0", className)}>
      {pageBlocks.map((block: any) => (
        <BlockRenderer key={block.id} block={block} />
      ))}
    </div>
  );
}
