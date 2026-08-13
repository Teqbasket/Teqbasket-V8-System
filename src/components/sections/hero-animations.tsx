'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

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
  className?: string;
}

export function HeroAnimation({ preset, className }: HeroAnimationProps) {
  // Respect reduced motion accessibility
  const shouldReduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (shouldReduceMotion) {
    return (
      <div className={cn("relative w-full h-full flex items-center justify-center overflow-hidden", className)}>
        <div className="w-64 h-64 rounded-full bg-primary/20 blur-3xl" />
      </div>
    );
  }

  const renderPreset = () => {
    switch (preset) {
      case 'NEURAL_MESH':
        return <NeuralMesh />;
      case 'LIQUID_BLOB':
        return <LiquidBlob />;
      case 'CYBER_GRID':
        return <CyberGrid />;
      case 'ORBITAL_SYNCH':
        return <OrbitalSynch />;
      case 'DATA_ASCENT':
        return <DataAscent />;
      case 'V8_ENGINE':
        return <V8Engine />;
      case 'PRISM_SHIFT':
        return <PrismShift />;
      case 'RADAR_OVERSIGHT':
        return <RadarOversight />;
      case 'HEX_FLOW':
        return <HexFlow />;
      case 'COSMIC_DUST':
        return <CosmicDust />;
      default:
        return <NeuralMesh />;
    }
  };

  return (
    <div className={cn("relative w-full h-full min-h-[400px] flex items-center justify-center overflow-hidden", className)}>
      {renderPreset()}
    </div>
  );
}

/* --- ANIMATION COMPONENTS --- */

function NeuralMesh() {
  const nodes = Array.from({ length: 20 });
  return (
    <div className="relative w-full h-full opacity-60">
      {nodes.map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-primary/40 rounded-full"
          initial={{ 
            x: Math.random() * 100 + "%", 
            y: Math.random() * 100 + "%" 
          }}
          animate={{
            x: [
              Math.random() * 100 + "%", 
              Math.random() * 100 + "%", 
              Math.random() * 100 + "%"
            ],
            y: [
              Math.random() * 100 + "%", 
              Math.random() * 100 + "%", 
              Math.random() * 100 + "%"
            ],
          }}
          transition={{
            duration: 15 + Math.random() * 10,
            repeat: Infinity,
            ease: "linear"
          }}
        />
      ))}
      <svg className="absolute inset-0 w-full h-full">
        <defs>
          <linearGradient id="line-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--apn-navy))" stopOpacity="0.1" />
            <stop offset="100%" stopColor="hsl(var(--apn-cyan))" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <motion.path
          d="M 10,10 L 90,90 M 90,10 L 10,90"
          stroke="url(#line-grad)"
          strokeWidth="0.5"
          animate={{ opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 5, repeat: Infinity }}
        />
      </svg>
    </div>
  );
}

function LiquidBlob() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <motion.div
        className="w-72 h-72 bg-gradient-to-tr from-primary/30 via-accent/20 to-success/10 rounded-full blur-2xl"
        animate={{
          scale: [1, 1.2, 0.9, 1.1, 1],
          rotate: [0, 90, 180, 270, 360],
          borderRadius: ["40% 60% 60% 40% / 40% 40% 60% 60%", "60% 40% 40% 60% / 60% 60% 40% 40%", "40% 60% 60% 40% / 40% 40% 60% 60%"]
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

function CyberGrid() {
  return (
    <div className="relative w-full h-full [perspective:1000px] overflow-hidden">
      <motion.div 
        className="absolute inset-0 w-[200%] h-[200%] -left-1/2 -top-1/2 opacity-20"
        style={{
          backgroundImage: `linear-gradient(to right, hsl(var(--primary)) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--primary)) 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
        }}
        animate={{
          rotateX: [60, 60],
          y: [0, -40]
        }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background pointer-events-none" />
    </div>
  );
}

function OrbitalSynch() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {[1, 2, 3, 4].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border border-primary/20"
          style={{ width: i * 80, height: i * 80 }}
          animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
          transition={{ duration: 10 + i * 5, repeat: Infinity, ease: "linear" }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-primary/40 rounded-full" />
        </motion.div>
      ))}
    </div>
  );
}

function DataAscent() {
  const particles = Array.from({ length: 40 });
  return (
    <div className="relative w-full h-full">
      {particles.map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-accent/30 rounded-full"
          initial={{ 
            x: Math.random() * 100 + "%", 
            y: "110%",
            opacity: 0 
          }}
          animate={{
            y: "-10%",
            opacity: [0, 1, 0]
          }}
          transition={{
            duration: 5 + Math.random() * 5,
            repeat: Infinity,
            delay: Math.random() * 5,
            ease: "easeOut"
          }}
        />
      ))}
    </div>
  );
}

function V8Engine() {
  return (
    <div className="relative w-full h-full flex items-center justify-center opacity-40">
      <motion.svg 
        viewBox="0 0 100 100" 
        className="w-64 h-64 text-primary fill-none stroke-current"
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
      >
        <circle cx="50" cy="50" r="45" strokeDasharray="5,5" />
        <circle cx="50" cy="50" r="30" strokeWidth="2" />
        <path d="M 50 5 L 50 20 M 95 50 L 80 50 M 50 95 L 50 80 M 5 50 L 20 50" strokeWidth="4" />
      </motion.svg>
    </div>
  );
}

function PrismShift() {
  return (
    <motion.div
      className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/10 to-success/20 blur-[100px] opacity-40"
      animate={{
        background: [
          "linear-gradient(to bottom right, hsla(var(--apn-navy), 0.2), hsla(var(--apn-cyan), 0.1))",
          "linear-gradient(to bottom right, hsla(var(--apn-cyan), 0.2), hsla(var(--apn-lime), 0.1))",
          "linear-gradient(to bottom right, hsla(var(--apn-lime), 0.2), hsla(var(--apn-navy), 0.1))",
        ]
      }}
      transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
    />
  );
}

function RadarOversight() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute border-2 border-primary/20 rounded-full"
          initial={{ width: 0, height: 0, opacity: 0.5 }}
          animate={{ width: 400, height: 400, opacity: 0 }}
          transition={{ duration: 4, repeat: Infinity, delay: i * 1.3, ease: "easeOut" }}
        />
      ))}
      <motion.div 
        className="absolute w-1 h-200 bg-gradient-to-t from-transparent via-primary/40 to-transparent"
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
}

function HexFlow() {
  return (
    <div className="absolute inset-0 opacity-10"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l25.98 15v30L30 60 4.02 45V15z' fill-opacity='0.1' fill='%23082A52'/%3E%3C/svg%3E")`,
        backgroundSize: '60px 60px'
      }}
    >
      <motion.div 
        className="w-full h-full bg-gradient-to-r from-primary/0 via-primary/50 to-primary/0"
        animate={{ x: ['-100%', '100%'] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

function CosmicDust() {
  const stars = Array.from({ length: 100 });
  return (
    <div className="relative w-full h-full overflow-hidden">
      {stars.map((_, i) => (
        <motion.div
          key={i}
          className="absolute bg-foreground rounded-full"
          style={{ 
            width: Math.random() * 2, 
            height: Math.random() * 2,
            left: Math.random() * 100 + "%",
            top: Math.random() * 100 + "%",
            opacity: Math.random() * 0.5
          }}
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.1, 0.5, 0.1]
          }}
          transition={{
            duration: 2 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 5
          }}
        />
      ))}
    </div>
  );
}
