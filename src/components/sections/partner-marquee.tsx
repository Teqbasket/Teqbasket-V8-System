'use client';

import React, { useMemo } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { Loader2, ShieldCheck } from 'lucide-react';
import type { ManagedContentNode, Project } from '@/types/domain';

/**
 * APN Real-time Partner Marquee - AUTO-SYNC v11.0
 * 
 * High-fidelity infinite scroll mesh for corporate reputation nodes.
 * Forensicially synchronizes with both the PORTFOLIO registry and PUBLISHED projects.
 */
export function PartnerMarquee() {
  // 1. Registry Handshake: Manual Portfolio Nodes
  const { data: partners, loading: loadingPartners } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'PORTFOLIO'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 2. Mission Registry Handshake: Published Projects (Auto-Sync)
  const { data: projects, loading: loadingProjects } = useQueryMesh<Project>(
    'projects',
    [where('status', '==', 'PUBLISHED')]
  );

  // 3. Technical Logo Resolution Mesh
  const logoMesh = useMemo(() => {
    const list: { id: string; name: string; url: string }[] = [];

    // A. Ingest Manual Partners
    partners.forEach(p => {
      if (p.image) {
        list.push({ id: p.id, name: p.title, url: p.image });
      }
    });

    // B. Ingest Auto-Synced Project Partners
    projects.forEach(p => {
      const logo = p.showcaseMetadata?.clientLogo || p.image;
      if (logo) {
        list.push({ id: `sync-${p.id}`, name: p.clientName || p.title, url: logo });
      }
    });

    return list;
  }, [partners, projects]);

  if ((loadingPartners || loadingProjects) && logoMesh.length === 0) {
    return (
      <div className="w-full py-8 flex items-center justify-center opacity-40">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (logoMesh.length === 0) return null;

  // Quadruple the array to ensure seamless infinite scroll propagation across wide viewports
  const extendedMesh = [...logoMesh, ...logoMesh, ...logoMesh, ...logoMesh];

  return (
    <section className="w-full overflow-hidden py-10 border-y border-border/30 bg-secondary/10 backdrop-blur-md select-none shadow-inner relative z-20">
      <div className="flex whitespace-nowrap relative">
        <motion.div 
          className="flex gap-20 md:gap-32 items-center px-4"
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
              <div className="relative h-10 md:h-14 w-40 md:w-56">
                <Image
                  src={node.url}
                  alt={node.name}
                  fill
                  className="object-contain grayscale group-hover:grayscale-0 transition-all duration-500"
                />
              </div>
              
              {/* Strategic Identity Indicator */}
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-500">
                 <Badge variant="outline" className="text-[7px] font-black uppercase tracking-widest bg-background/80 backdrop-blur-md border-primary/20 text-primary whitespace-nowrap">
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
