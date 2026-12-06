'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { normalizeStorageUrl } from '@/lib/media-utils';

/**
 * APN Canonical Page Background - ATMOSPHERIC MESH v1.4
 * 
 * Hardened with clinical normalization and dynamic color stabilization.
 * RECALIBRATED: Implements zero-flash image stabilization mesh.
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
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,_#0dafbe33,_transparent_70%)] animate-pulse duration-[10s]" />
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
