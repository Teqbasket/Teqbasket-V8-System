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
 * APN Real-time Partner Marquee - COMPACT COLOUR OPTIMIZED v11.3
 *
 * High-fidelity infinite scroll mesh for corporate reputation nodes.
 * Synchronizes with the PORTFOLIO registry and PUBLISHED projects,
 * removes duplicate partner names, and prioritizes brand-consistent logos.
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
    // Use a Map keyed by name to ensure unique partner representation.
    const uniqueMap = new Map<string, { id: string; name: string; url: string }>();

    // Manual partners take priority because they usually have higher-fidelity logos.
    partners.forEach((partner) => {
      if (partner.image) {
        uniqueMap.set(partner.title.toUpperCase(), {
          id: partner.id,
          name: partner.title,
          url: partner.image,
        });
      }
    });

    // Add published projects when a matching partner has not already been added.
    projects.forEach((project) => {
      const logo = project.showcaseMetadata?.clientLogo || project.image;
      const name = project.clientName || project.title;

      if (logo && !uniqueMap.has(name.toUpperCase())) {
        uniqueMap.set(name.toUpperCase(), {
          id: `sync-${project.id}`,
          name,
          url: logo,
        });
      }
    });

    return Array.from(uniqueMap.values());
  }, [partners, projects]);

  if ((loadingPartners || loadingProjects) && logoMesh.length === 0) {
    return (
      <div className="flex w-full items-center justify-center py-8 opacity-40">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
      </div>
    );
  }

  if (logoMesh.length === 0) return null;

  // Duplicate the data to maintain the seamless marquee animation.
  const extendedMesh = [
    ...logoMesh,
    ...logoMesh,
    ...logoMesh,
    ...logoMesh,
    ...logoMesh,
    ...logoMesh,
  ];

  return (
    <section className="relative z-20 w-full select-none overflow-hidden border-y border-border/30 bg-secondary/10 py-7 shadow-inner backdrop-blur-md">
      <div className="relative flex whitespace-nowrap">
        <motion.div
          className="flex items-center gap-14 px-4 md:gap-28"
          animate={{ x: [-2000, 0] }}
          transition={{
            duration: 60,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          {extendedMesh.map((node, index) => (
            <div
              key={`${node.id}-${index}`}
              className="group relative flex shrink-0 items-center justify-center transition-transform duration-500 hover:scale-105"
            >
              <div className="relative h-10 w-36 md:h-14 md:w-52">
                <Image
                  src={node.url}
                  alt={node.name}
                  fill
                  className="object-contain transition-opacity duration-300"
                />
              </div>

              {/* Partner name appears on hover without changing the marquee data. */}
              <div className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <Badge
                  variant="outline"
                  className="whitespace-nowrap border-primary/20 bg-background/90 px-2.5 py-0.5 text-[7px] font-black uppercase tracking-widest text-primary backdrop-blur-md"
                >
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
