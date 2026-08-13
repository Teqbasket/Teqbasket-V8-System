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
        <div className="w-64 h-64 rounded-full bg-primary/10 blur-3xl opacity-50" />
      </div>
    );
  }

  const renderPreset = () => {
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
    <div className={cn("relative w-full h-full min-h-[300px] md:min-h-[400px] flex items-center justify-center overflow-hidden", className)}>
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

/* --- REFINED PRESETS WITH PERFORMANCE GUARDS --- */

function NeuralMesh({ speed, scale }: { speed: number, scale: number }) {
  const [points, setPoints] = useState<{x: string, y: string, d: number}[]>([]);
  
  useEffect(() => {
    // Generate static start positions on client to avoid hydration mismatch
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 8 : 15;
    setPoints(Array.from({ length: count }).map(() => ({
      x: Math.random() * 100 + "%",
      y: Math.random() * 100 + "%",
      d: (15 / speed) + Math.random() * 10
    })));
  }, [speed]);

  return (
    <div className="relative w-full h-full opacity-60">
      {points.map((p, i) => (
        <motion.div
          key={i}
          className="absolute w-1.5 h-1.5 bg-primary/40 rounded-full"
          initial={{ x: p.x, y: p.y }}
          animate={{
            x: [p.x, (Math.random() * 100) + "%", (Math.random() * 100) + "%"],
            y: [p.y, (Math.random() * 100) + "%", (Math.random() * 100) + "%"],
          }}
          transition={{
            duration: p.d,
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
      className="w-48 h-48 sm:w-72 sm:h-72 bg-gradient-to-tr from-apn-navy/40 via-apn-cyan/30 to-apn-lime/20 rounded-full blur-3xl"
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
    <div className="relative w-full h-full [perspective:1000px] flex items-center justify-center">
      <motion.div 
        className="absolute w-[200%] h-[200%] opacity-20"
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
          style={{ width: i * 80, height: i * 80 }}
          animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
          transition={{ duration: (12 + i * 4) / speed, repeat: Infinity, ease: "linear" }}
        >
          <div className={cn(
            "absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 sm:w-3 sm:h-3 rounded-full shadow-lg",
            i === 1 ? "bg-apn-cyan" : i === 2 ? "bg-apn-lime" : "bg-apn-navy"
          )} />
        </motion.div>
      ))}
    </div>
  );
}

function DataAscent({ speed, scale }: { speed: number, scale: number }) {
  const [points, setPoints] = useState<{x: string, d: number, l: number}[]>([]);
  
  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 15 : 30;
    setPoints(Array.from({ length: count }).map(() => ({
      x: Math.random() * 100 + "%",
      d: (4 + Math.random() * 4) / speed,
      l: Math.random() * 5
    })));
  }, [speed]);

  return (
    <div className="relative w-full h-full">
      {points.map((p, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-4 bg-gradient-to-t from-transparent to-apn-cyan/40 rounded-full"
          initial={{ x: p.x, y: "110%", opacity: 0 }}
          animate={{ y: "-20%", opacity: [0, 1, 0] }}
          transition={{
            duration: p.d,
            repeat: Infinity,
            delay: p.l,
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
        className="w-48 h-48 sm:w-64 sm:h-64 border-8 border-dashed border-primary/10 rounded-full flex items-center justify-center"
        animate={{ rotate: 360 }}
        transition={{ duration: 20 / speed, repeat: Infinity, ease: "linear" }}
      >
        <motion.div 
          className="w-32 h-32 sm:w-40 sm:h-40 border-4 border-apn-cyan/20 rounded-full flex items-center justify-center"
          animate={{ rotate: -360 }}
          transition={{ duration: 10 / speed, repeat: Infinity, ease: "linear" }}
        >
          <Zap className="w-8 h-8 sm:w-12 sm:h-12 text-apn-lime opacity-40" />
        </motion.div>
      </motion.div>
    </div>
  );
}

function PrismShift({ speed, scale }: { speed: number, scale: number }) {
  return (
    <motion.div
      className="absolute inset-0 blur-[80px] md:blur-[120px]"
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
      <div className="absolute w-64 h-64 sm:w-80 sm:h-80 border border-primary/20 rounded-full" />
      <div className="absolute w-32 h-32 sm:w-40 sm:h-40 border border-primary/10 rounded-full" />
      <motion.div 
        className="absolute w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] bg-gradient-to-tr from-apn-cyan/20 to-transparent rounded-full origin-center"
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
  const [particles, setParticles] = useState<{w: number, x: string, y: string, d: number, l: number}[]>([]);
  
  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 25 : 50;
    setParticles(Array.from({ length: count }).map(() => ({
      w: Math.random() * 3,
      x: Math.random() * 100 + "%",
      y: Math.random() * 100 + "%",
      d: (2 + Math.random() * 3) / speed,
      l: Math.random() * 5
    })));
  }, [speed]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      {particles.map((p, i) => (
        <motion.div
          key={i}
          className="absolute bg-apn-cyan/30 rounded-full"
          style={{ 
            width: p.w, 
            height: p.w,
            left: p.x,
            top: p.y,
          }}
          animate={{ scale: [1, 2, 1], opacity: [0.1, 0.4, 0.1] }}
          transition={{ duration: p.d, repeat: Infinity, delay: p.l }}
        />
      ))}
    </div>
  );
}
