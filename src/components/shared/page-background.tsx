'use client';

import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

/**
 * APN Canonical Page Background - ATMOSPHERIC MESH v1.0
 * 
 * Orchestrates the visual base for public viewports. 
 * Supports high-fidelity gradients or remote-image visuals with an optional 
 * forensic dot pattern for technical depth.
 */

interface BackgroundConfig {
  type: 'gradient' | 'image';
  imageUrl?: string;
  showDots?: boolean;
  overlayOpacity?: number;
}

interface PageBackgroundProps {
  config?: BackgroundConfig;
  className?: string;
}

export function PageBackground({ config, className }: PageBackgroundProps) {
  // --- CLINICAL DEFAULTS MESH ---
  const { 
    type = 'gradient', 
    imageUrl = '', 
    showDots = true, 
    overlayOpacity = 0.5 
  } = config || {};

  return (
    <div className={cn("absolute inset-0 -z-10 overflow-hidden pointer-events-none select-none", className)}>
      {/* 1. LAYER ONE: COLOR BASE */}
      <div className="absolute inset-0 bg-[#051426]" />

      {/* 2. LAYER TWO: DYNAMIC MESH */}
      {type === 'gradient' ? (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,_#0dafbe33,_transparent_70%)] animate-pulse duration-[10s]" />
      ) : (
        <>
          {imageUrl && (
            <Image 
              src={imageUrl} 
              alt="" 
              fill 
              className="object-cover opacity-100" 
              priority
              unoptimized
            />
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
