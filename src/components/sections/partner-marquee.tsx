'use client';

import React, { useMemo } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import type { ManagedContentNode, Project } from '@/types/domain';
import { Badge } from '@/components/ui/badge';

/**
 * APN Real-time Partner Marquee - AUTO-SYNC v11.1
 * 
 * High-fidelity infinite scroll mesh for corporate reputation nodes.
 * Forensicially synchronizes with both the PORTFOLIO registry and PUBLISHED projects.
 * Optimized to prevent duplication and prioritize brand-consistent logos.
 */
export function PartnerMarquee() {
  // 1. Registry Handshake: Manual Portfolio Nodes (Explicit brand logos)
  const { data: partners, loading: loadingPartners } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'PORTFOLIO'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 2. Mission Registry Handshake: Published Projects (Identity-Project relationships)
  const { data: projects, loading: loadingProjects } = useQueryMesh<Project>(
    'projects',
    [
      where('status', '==', 'PUBLISHED'),
      orderBy('updatedAt', 'desc')
    ]
  );

  // 3. Technical Logo Resolution Mesh
  const logoMesh = useMemo(() => {
    // We use a Map keyed by name to ensure unique partner representation
    const uniqueMap = new Map<string, { id: string; name: string; url: string }>();

    // A. Ingest Manual Partners (Top Priority - usually higher fidelity logos)
    partners.forEach(p => {
      if (p.image) {
        uniqueMap.set(p.title.toUpperCase(), { id: p.id, name: p.title, url: p.image });
      }
    });

    // B. Ingest Auto-Synced Project Partners
    projects.forEach(p => {
      const logo = p.showcaseMetadata?.clientLogo || p.image;
      const name = p.clientName || p.title;
      
      // If we don't have this partner yet, or the project provides a specific client logo
      if (logo && !uniqueMap.has(name.toUpperCase())) {
        uniqueMap.set(name.toUpperCase(), { id: `sync-${p.id}`, name, url: logo });
      }
    });

    return Array.from(uniqueMap.values());
  }, [partners, projects]);

  if ((loadingPartners || loadingProjects) && logoMesh.length === 0) {
    return (
      <div className="w-full py-12 flex items-center justify-center opacity-40">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (logoMesh.length === 0) return null;

  // Duplicate to ensure seamless scroll across wide viewports
  // Using 6x multiplier for dense high-res screens
  const extendedMesh = [...logoMesh, ...logoMesh, ...logoMesh, ...logoMesh, ...logoMesh, ...logoMesh];

  return (
    <section className="w-full overflow-hidden py-12 border-y border-border/30 bg-secondary/10 backdrop-blur-md select-none shadow-inner relative z-20">
      <div className="flex whitespace-nowrap relative">
        <motion.div 
          className="flex gap-24 md:gap-40 items-center px-4"
          animate={{ x: [-2000, 0] }}
          transition={{ 
            duration: 60, 
            repeat: Infinity, 
            ease: "linear" 
          }}
        >
          {extendedMesh.map((node, i) => (
            <div 
              key={`${node.id}-${i}`} 
              className="flex items-center justify-center shrink-0 transition-all duration-700 hover:scale-110 group relative"
            >
              <div className="relative h-12 md:h-16 w-44 md:w-64">
                <Image
                  src={node.url}
                  alt={node.name}
                  fill
                  className="object-contain grayscale group-hover:grayscale-0 opacity-40 group-hover:opacity-100 transition-all duration-500"
                />
              </div>
              
              {/* Strategic Identity Indicator */}
              <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-500">
                 <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest bg-background/90 backdrop-blur-md border-primary/20 text-primary whitespace-nowrap px-3 py-0.5">
                    {node.name}
                 </Badge>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
