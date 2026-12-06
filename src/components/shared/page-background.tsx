'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { normalizeStorageUrl } from '@/lib/media-utils';

/**
 * APN Canonical Page Background - ATMOSPHERIC MESH v1.9
 * 
 * Hardened with clinical normalization and dynamic color stabilization.
 * RECALIBRATED: Implements zero-flash image stabilization and high-fidelity CSS curves.
 * UPDATED: Optimized for maximum luminance (near-white) and ultra-subtle edge accents.
 * MODIFIED: Support for 'solid' type to remove colorful gradient effects.
 */

interface BackgroundConfig {
  type: 'gradient' | 'image' | 'solid';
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
    backgroundColor = '#ffffff', // Recalibrated default to pure white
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
        style={{ backgroundColor: backgroundColor || '#ffffff' }} 
      />

      {/* 2. LAYER TWO: GRADIENT MESH - Only rendered if type is gradient */}
      {type === 'gradient' && (
        <div className="absolute inset-0 overflow-hidden animate-in fade-in duration-1000">
           {/* Top Technical Glow - High Luminance (Reduced to 6% intensity) */}
           <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-25%,_#0dafbe06,_transparent_60%)]" />
           
           {/* Aqua Edge Accent - Top Left (Moved further out, reduced to 10% opacity) */}
           <div 
             className="absolute top-[-40%] left-[-30%] w-[100%] h-[100%] opacity-10 blur-[120px]" 
             style={{ 
               background: 'radial-gradient(circle at 20% 30%, #0C92A1 0%, transparent 60%)',
               borderRadius: '30% 70% 70% 30% / 30% 30% 70% 70%' 
             }} 
           />

           {/* Lime Edge Accent - Bottom Left (Relocated from right side and reduced to 8% opacity) */}
           <div 
             className="absolute bottom-[-40%] left-[-20%] w-[100%] h-[100%] opacity-8 blur-[120px]"
             style={{ 
               background: 'radial-gradient(circle at 30% 70%, #A5BE12 0%, transparent 60%)',
               borderRadius: '70% 30% 30% 70% / 70% 70% 30% 30%'
             }} 
           />
        </div>
      )}

      {/* 3. LAYER THREE: IMAGE MESH */}
      {type === 'image' && (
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
      
      {/* 4. LAYER FOUR: FORENSIC GEOMETRY (Reduced opacity for ultra-clean look) */}
      {showDots && (
        <div 
          className="absolute inset-0 opacity-[0.015] dark:opacity-[0.03]" 
          style={{ 
            backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', 
            backgroundSize: '32px 32px' 
          }} 
        />
      )}

      {/* 5. LAYER FIVE: GRADIENT TERMINUS - Optimized for High Luminance */}
      <div className={cn(
        "absolute inset-0 bg-gradient-to-b from-transparent via-transparent opacity-20",
        type === 'gradient' ? "to-background" : (type === 'image' ? "to-[#051426]" : "to-transparent")
      )} />
    </div>
  );
}
