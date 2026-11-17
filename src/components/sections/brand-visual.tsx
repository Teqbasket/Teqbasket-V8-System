
'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { useDocMesh } from '@/hooks/use-db-client';
import { useTheme } from 'next-themes';

/**
 * APN High-Fidelity Brand Visual - IMAGE ONLY RECALIBRATION
 * 
 * Optimized for absolute logo clarity using the dynamic landscape asset node.
 * Hardened with preloading and reveal protocols for above-the-fold stabilization.
 */
export function BrandVisual() {
  const { theme } = useTheme();
  const { data: branding, loading } = useDocMesh<any>('managed_content', 'branding-configuration');
  const [imgLoaded, setImgLoaded] = useState(false);
  
  const logoUrl = (theme === 'dark' && branding?.logoDark) ? branding.logoDark : (branding?.logoPrimary || null);
  const brandName = branding?.brandName || 'APN WebWorks';

  return (
    <div 
      className="relative flex items-center justify-center w-full max-w-[320px] sm:max-w-[450px] md:max-w-[500px] lg:max-w-[520px] aspect-square select-none pointer-events-none sm:pointer-events-auto"
      role="img"
      aria-label="APN WebWorks High-Fidelity Corporate Identity Visual"
    >
      
      {/* --- PHASE 1: ATMOSPHERIC RADIANCE --- */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <motion.div 
          animate={{ 
            scale: [1, 1.15, 1],
            opacity: [0.06, 0.12, 0.06]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[15%] left-[15%] w-[70%] h-[70%] bg-apn-lime/20 blur-[80px] md:blur-[100px] rounded-full will-change-transform" 
        />
        <motion.div 
          animate={{ 
            scale: [1.15, 1, 1.15],
            opacity: [0.1, 0.15, 0.1]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute inset-0 bg-apn-cyan/15 blur-[100px] md:blur-[140px] rounded-full will-change-transform" 
        />
      </div>

      {/* --- PHASE 2: ORBITAL PROTOCOLS --- */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          className="absolute w-[100%] h-[100%] rounded-full border-2 border-primary/10 border-dashed will-change-transform opacity-40" 
        />
      </div>

      {/* --- PHASE 3: LIQUID GLASS CONTAINER --- */}
      <motion.div 
        animate={{
          y: [0, -10, 0],
          rotate: [0, 0.5, -0.5, 0]
        }}
        transition={{ 
          y: { duration: 15, repeat: Infinity, ease: "easeInOut" },
          rotate: { duration: 20, repeat: Infinity, ease: "easeInOut" }
        }}
        className="relative z-20 will-change-transform"
      >
        <motion.div 
          className={cn(
            "relative w-72 h-72 sm:w-88 sm:h-88 md:w-96 md:h-96 lg:w-[480px] lg:h-[480px]",
            "bg-white/40 dark:bg-white/[0.05] backdrop-blur-3xl",
            "border border-white/40 dark:border-white/15 hover:border-primary/40",
            "shadow-[0_40px_100px_rgba(0,0,0,0.1)] flex items-center justify-center group overflow-hidden transition-all duration-700",
            "border-t-white/60 dark:border-t-white/30 will-change-[border-radius,transform]"
          )}
          animate={{
            borderRadius: [
              "50%",
              "48% 52% 54% 46% / 46% 54% 48% 52%",
              "50%"
            ]
          }}
          transition={{ 
            duration: 25, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
        >
          <div className="absolute inset-0 pointer-events-none motion-safe:animate-shine-pass bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full" aria-hidden="true" />
          
          <div className="relative flex flex-col items-center justify-center z-30 w-full h-full px-12">
            {logoUrl && (
              <div className={cn(
                "relative w-full h-40 transition-opacity duration-1000 group-hover:scale-110",
                imgLoaded ? "opacity-100" : "opacity-0"
              )}>
                 <Image 
                   src={logoUrl} 
                   alt={brandName} 
                   fill 
                   className="object-contain" 
                   unoptimized 
                   priority={true}
                   onLoad={() => setImgLoaded(true)}
                 />
              </div>
            )}
            
            {/* Fallback only if genuinely missing and not loading */}
            {!loading && !logoUrl && (
              <div className="w-24 h-24 md:w-32 md:h-32 bg-primary rounded-full flex items-center justify-center shadow-3xl border-2 border-white/10 relative overflow-hidden">
                <div className="absolute inset-0 bg-white dark:bg-slate-900 opacity-100" />
                <Cpu className="w-12 h-12 md:w-16 md:h-16 text-primary dark:text-white relative z-10" aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="absolute top-12 left-12 hidden sm:flex items-center gap-3 px-4 py-2 bg-background/60 dark:bg-white/10 backdrop-blur-md rounded-full border border-border/40">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" aria-hidden="true" />
             <span className="text-[8px] font-black uppercase tracking-widest">Node Active</span>
          </div>
        </motion.div>

        <motion.div 
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-2 -right-2 p-5 glass-card border-primary/20 rounded-full shadow-2xl z-40 backdrop-blur-3xl border-t-white/30 will-change-transform"
          aria-hidden="true"
        >
           <Zap className="w-5 h-5 text-apn-lime fill-apn-lime" />
        </motion.div>
      </motion.div>
    </div>
  );
}
