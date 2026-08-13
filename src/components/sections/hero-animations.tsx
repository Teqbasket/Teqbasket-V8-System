
'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Zap } from 'lucide-react';

export type HeroAnimationPreset = 
  | 'NEURAL_MESH'
  | 'LIQUID_BLOB'
  | 'CYBER_GRID'
  | 'ORBITAL_SYNCH'
  | 'DATA_ASCENT'
  | 'V8_ENGINE'
  | 'PRISM_SHIFT'
  | 'RADAR_OVERSIGHT'
  | 'HEX_FLOW'
  | 'COSMIC_DUST';

interface HeroAnimationProps {
  preset: HeroAnimationPreset;
  speed?: number;
  scale?: number;
  className?: string;
}

export function HeroAnimation({ preset, speed = 1, scale = 1, className }: HeroAnimationProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const shouldReduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (shouldReduceMotion) {
    return (
      <div className={cn("relative w-full h-full flex items-center justify-center overflow-hidden", className)}>
        <div className="w-64 h-64 rounded-full bg-primary/10 blur-3xl" />
      </div>
    );
  }

  const renderPreset = () => {
    // Defer rendering presets that use Math.random() until client-side hydration is complete
    // to prevent hydration mismatch errors.
    if (!mounted) return null;

    switch (preset) {
      case 'NEURAL_MESH': return <NeuralMesh speed={speed} scale={scale} />;
      case 'LIQUID_BLOB': return <LiquidBlob speed={speed} scale={scale} />;
      case 'CYBER_GRID': return <CyberGrid speed={speed} scale={scale} />;
      case 'ORBITAL_SYNCH': return <OrbitalSynch speed={speed} scale={scale} />;
      case 'DATA_ASCENT': return <DataAscent speed={speed} scale={scale} />;
      case 'V8_ENGINE': return <V8Engine speed={speed} scale={scale} />;
      case 'PRISM_SHIFT': return <PrismShift speed={speed} scale={scale} />;
      case 'RADAR_OVERSIGHT': return <RadarOversight speed={speed} scale={scale} />;
      case 'HEX_FLOW': return <HexFlow speed={speed} scale={scale} />;
      case 'COSMIC_DUST': return <CosmicDust speed={speed} scale={scale} />;
      default: return <NeuralMesh speed={speed} scale={scale} />;
    }
  };

  return (
    <div className={cn("relative w-full h-full min-h-[400px] flex items-center justify-center overflow-hidden", className)}>
      <motion.div 
        className="w-full h-full flex items-center justify-center"
        animate={{ scale }}
        transition={{ duration: 0.5 }}
      >
        {renderPreset()}
      </motion.div>
    </div>
  );
}

/* --- REFINED PRESETS --- */

function NeuralMesh({ speed, scale }: { speed: number, scale: number }) {
  const nodes = Array.from({ length: 15 });
  return (
    <div className="relative w-full h-full opacity-60">
      {nodes.map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1.5 h-1.5 bg-primary/40 rounded-full"
          initial={{ x: Math.random() * 100 + "%", y: Math.random() * 100 + "%" }}
          animate={{
            x: [Math.random() * 100 + "%", Math.random() * 100 + "%", Math.random() * 100 + "%"],
            y: [Math.random() * 100 + "%", Math.random() * 100 + "%", Math.random() * 100 + "%"],
          }}
          transition={{
            duration: (15 / speed) + Math.random() * 10,
            repeat: Infinity,
            ease: "linear"
          }}
        />
      ))}
      <svg className="absolute inset-0 w-full h-full">
        <motion.path
          d="M 20,20 Q 50,80 80,20"
          stroke="currentColor"
          className="text-primary/10"
          strokeWidth="1"
          fill="none"
          animate={{ pathLength: [0, 1, 0] }}
          transition={{ duration: 10 / speed, repeat: Infinity }}
        />
      </svg>
    </div>
  );
}

function LiquidBlob({ speed, scale }: { speed: number, scale: number }) {
  return (
    <motion.div
      className="w-72 h-72 bg-gradient-to-tr from-apn-navy/40 via-apn-cyan/30 to-apn-lime/20 rounded-full blur-3xl"
      animate={{
        scale: [1 * scale, 1.2 * scale, 0.9 * scale, 1 * scale],
        borderRadius: ["40% 60% 60% 40% / 40% 40% 60% 60%", "60% 40% 40% 60% / 60% 60% 40% 40%", "40% 60% 60% 40% / 40% 40% 60% 60%"]
      }}
      transition={{ duration: 15 / speed, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

function CyberGrid({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full [perspective:1000px]">
      <motion.div 
        className="absolute inset-0 w-[200%] h-[200%] -left-1/2 -top-1/2 opacity-20"
        style={{
          backgroundImage: `linear-gradient(to right, hsl(var(--apn-cyan)) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--apn-cyan)) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
          rotateX: 60
        }}
        animate={{ y: [0, -50] }}
        transition={{ duration: 3 / speed, repeat: Infinity, ease: "linear" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background pointer-events-none" />
    </div>
  );
}

function OrbitalSynch({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border border-primary/20"
          style={{ width: i * 100, height: i * 100 }}
          animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
          transition={{ duration: (12 + i * 4) / speed, repeat: Infinity, ease: "linear" }}
        >
          <div className={cn(
            "absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full shadow-lg",
            i === 1 ? "bg-apn-cyan" : i === 2 ? "bg-apn-lime" : "bg-apn-navy"
          )} />
        </motion.div>
      ))}
    </div>
  );
}

function DataAscent({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full">
      {Array.from({ length: 30 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-4 bg-gradient-to-t from-transparent to-apn-cyan/40 rounded-full"
          initial={{ x: Math.random() * 100 + "%", y: "110%", opacity: 0 }}
          animate={{ y: "-20%", opacity: [0, 1, 0] }}
          transition={{
            duration: (4 + Math.random() * 4) / speed,
            repeat: Infinity,
            delay: Math.random() * 5,
            ease: "linear"
          }}
        />
      ))}
    </div>
  );
}

function V8Engine({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <motion.div 
        className="w-64 h-64 border-8 border-dashed border-primary/10 rounded-full flex items-center justify-center"
        animate={{ rotate: 360 }}
        transition={{ duration: 20 / speed, repeat: Infinity, ease: "linear" }}
      >
        <motion.div 
          className="w-40 h-40 border-4 border-apn-cyan/20 rounded-full flex items-center justify-center"
          animate={{ rotate: -360 }}
          transition={{ duration: 10 / speed, repeat: Infinity, ease: "linear" }}
        >
          <Zap className="w-12 h-12 text-apn-lime opacity-40" />
        </motion.div>
      </motion.div>
    </div>
  );
}

function PrismShift({ speed, scale }: { speed: number, scale: number }) {
  return (
    <motion.div
      className="absolute inset-0 blur-[120px]"
      animate={{
        background: [
          "radial-gradient(circle, hsla(var(--apn-navy), 0.3) 0%, transparent 70%)",
          "radial-gradient(circle, hsla(var(--apn-cyan), 0.3) 0%, transparent 70%)",
          "radial-gradient(circle, hsla(var(--apn-lime), 0.3) 0%, transparent 70%)",
          "radial-gradient(circle, hsla(var(--apn-navy), 0.3) 0%, transparent 70%)",
        ]
      }}
      transition={{ duration: 8 / speed, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

function RadarOversight({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div className="absolute w-80 h-80 border border-primary/20 rounded-full" />
      <div className="absolute w-40 h-40 border border-primary/10 rounded-full" />
      <motion.div 
        className="absolute w-[400px] h-[400px] bg-gradient-to-tr from-apn-cyan/20 to-transparent rounded-full origin-center"
        style={{ clipPath: 'polygon(50% 50%, 100% 0, 100% 100%)' }}
        animate={{ rotate: 360 }}
        transition={{ duration: 4 / speed, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
}

function HexFlow({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="absolute inset-0 opacity-10"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l25.98 15v30L30 60 4.02 45V15z' fill-opacity='0.1' fill='%230DAFBE'/%3E%3C/svg%3E")`,
        backgroundSize: '80px 80px'
      }}
    >
      <motion.div 
        className="w-full h-full bg-gradient-to-b from-transparent via-apn-lime/40 to-transparent"
        animate={{ y: ['-100%', '100%'] }}
        transition={{ duration: 15 / speed, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
}

function CosmicDust({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full overflow-hidden">
      {Array.from({ length: 50 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute bg-apn-cyan/30 rounded-full"
          style={{ 
            width: Math.random() * 3, 
            height: Math.random() * 3,
            left: Math.random() * 100 + "%",
            top: Math.random() * 100 + "%",
          }}
          animate={{ scale: [1, 2, 1], opacity: [0.1, 0.4, 0.1] }}
          transition={{ duration: (2 + Math.random() * 3) / speed, repeat: Infinity, delay: Math.random() * 5 }}
        />
      ))}
    </div>
  );
}
