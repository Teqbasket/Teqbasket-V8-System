'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import imageData from '@/app/lib/placeholder-images.json';

/**
 * APN Strategic Partner Marquee - REAL VIEW STABILIZED
 * 
 * High-fidelity infinite scroll mesh for corporate reputation nodes.
 * Recalibrated to show full-color logos (Real View) within a full-width cover bar.
 */
export function PartnerMarquee() {
  const PARTNERS = [
    { id: 'p1', name: 'Ganesha', image: imageData['partner-ganesha'] },
    { id: 'p2', name: 'Sunsea', image: imageData['partner-sunsea'] },
    { id: 'p3', name: 'Maddela', image: imageData['partner-maddela'] },
    { id: 'p4', name: 'Princess', image: imageData['partner-princess'] },
    { id: 'p5', name: 'JJ Rental', image: imageData['partner-jj'] },
  ];

  // Triple the array to ensure seamless infinite scroll propagation
  const extendedPartners = [...PARTNERS, ...PARTNERS, ...PARTNERS];

  return (
    <section className="w-full overflow-hidden py-8 border-y border-white/10 bg-secondary/10 backdrop-blur-md select-none shadow-inner">
      <div className="flex whitespace-nowrap relative">
        <motion.div 
          className="flex gap-20 md:gap-32 items-center px-4"
          // Animate from negative (left) to zero (right) for right-side running motion
          animate={{ x: [-2000, 0] }}
          transition={{ 
            duration: 50, 
            repeat: Infinity, 
            ease: "linear" 
          }}
        >
          {extendedPartners.map((partner, i) => (
            <div 
              key={`${partner.id}-${i}`} 
              className="flex items-center justify-center shrink-0 transition-all duration-700 hover:scale-110"
            >
              <div className="relative h-10 md:h-14 w-40 md:w-56">
                <Image
                  src={partner.image.url}
                  alt={partner.name}
                  fill
                  className="object-contain"
                  data-ai-hint={partner.image.hint}
                />
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
