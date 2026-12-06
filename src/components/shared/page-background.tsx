'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { normalizeStorageUrl } from '@/lib/media-utils';

/**
 * APN Canonical Page Background - ATMOSPHERIC MESH v1.5
 * 
 * Hardened with clinical normalization and dynamic color stabilization.
 * RECALIBRATED: Implements zero-flash image stabilization and high-fidelity CSS curves.
 */

interface BackgroundConfig {
  type: 'gradient' | 'image';
  imageUrl?: string;
  backgroundColor?: string;
  showDots?: boolean;
  overlayOpacity?: number;
}

interface PageBackgroundProps {
  config?: BackgroundConfig;
  className?: string;
}

export function PageBackground({ config, className }: PageBackgroundProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  // --- CLINICAL DEFAULTS MESH ---
  const { 
    type = 'gradient', 
    imageUrl = '', 
    backgroundColor = '#051426',
    showDots = true, 
    overlayOpacity = 0.5 
  } = config || {};

  const normalizedUrl = normalizeStorageUrl(imageUrl);

  // Reset load state when URL changes to prevent flashing old visual
  useEffect(() => {
    setIsLoaded(false);
  }, [normalizedUrl]);

  return (
    <div className={cn("absolute inset-0 -z-10 overflow-hidden pointer-events-none select-none", className)}>
      {/* 1. LAYER ONE: COLOR BASE - Always visible as the fallback mesh */}
      <div 
        className="absolute inset-0 transition-colors duration-1000" 
        style={{ backgroundColor: backgroundColor || '#051426' }} 
      />

      {/* 2. LAYER TWO: DYNAMIC MESH */}
      {type === 'gradient' ? (
        <div className="absolute inset-0 overflow-hidden">
           {/* Primary technical glow */}
           <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,_#0dafbe15,_transparent_70%)] animate-pulse duration-[10s]" />
           
           {/* Aqua Curved Accent - CSS Shape Mesh */}
           <div 
             className="absolute top-[-20%] left-[-10%] w-full h-full opacity-30 blur-[120px]" 
             style={{ 
               background: 'radial-gradient(circle at 20% 30%, #0C92A1 0%, transparent 60%)',
               borderRadius: '40% 60% 70% 30% / 40% 50% 60% 70%' 
             }} 
           />

           {/* Lime Curved Accent - CSS Shape Mesh */}
           <div 
             className="absolute bottom-[-20%] right-[-10%] w-full h-full opacity-25 blur-[120px]"
             style={{ 
               background: 'radial-gradient(circle at 80% 70%, #A5BE12 0%, transparent 60%)',
               borderRadius: '60% 40% 30% 70% / 50% 40% 70% 60%'
             }} 
           />
        </div>
      ) : (
        <>
          {typeof normalizedUrl === 'string' && normalizedUrl && (
            <div className={cn(
              "absolute inset-0 transition-opacity duration-1000",
              isLoaded ? "opacity-100" : "opacity-0"
            )}>
              <Image 
                src={normalizedUrl} 
                alt="" 
                fill 
                className="object-cover" 
                priority
                unoptimized
                onLoad={() => setIsLoaded(true)}
              />
            </div>
          )}
          {/* Obsidian Overlay for Information Legibility */}
          <div 
            className="absolute inset-0 bg-[#051426]" 
            style={{ opacity: overlayOpacity }} 
          />
        </>
      )}
      
      {/* 3. LAYER THREE: FORENSIC GEOMETRY */}
      {showDots && (
        <div 
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.06]" 
          style={{ 
            backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', 
            backgroundSize: '32px 32px' 
          }} 
        />
      )}

      {/* 4. LAYER FOUR: GRADIENT TERMINUS */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#051426] opacity-60" />
    </div>
  );
}
