'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import imageData from '@/app/lib/placeholder-images.json';

/**
 * APN Strategic Partner Marquee
 * High-fidelity infinite scroll mesh for corporate reputation nodes.
 * Recalibrated to py-4 for compact vertical footprint.
 */
export function PartnerMarquee() {
  const PARTNERS = [
    { id: 'p1', name: 'Ganesha', image: imageData['partner-ganesha'] },
    { id: 'p2', name: 'Sunsea', image: imageData['partner-sunsea'] },
    { id: 'p3', name: 'Maddela', image: imageData['partner-maddela'] },
    { id: 'p4', name: 'Princess', image: imageData['partner-princess'] },
    { id: 'p5', name: 'JJ Rental', image: imageData['partner-jj'] },
  ];

  // Triple the array to ensure seamless infinite scroll
  const extendedPartners = [...PARTNERS, ...PARTNERS, ...PARTNERS];

  return (
    <section className="w-full overflow-hidden py-4 border-y border-white/5 bg-background/20 select-none">
      <div className="flex whitespace-nowrap relative">
        <motion.div 
          className="flex gap-16 md:gap-24 items-center px-4"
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
              className="flex items-center justify-center shrink-0 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-700"
            >
              <div className="relative h-8 md:h-12 w-32 md:w-48">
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
