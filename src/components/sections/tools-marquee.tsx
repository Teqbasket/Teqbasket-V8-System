'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Database, 
  Code, 
  Cloud, 
  Github, 
  Slack, 
  MessageSquare, 
  FileJson, 
  Layers, 
  Cpu,
  Monitor,
  Terminal,
  Zap,
  HardDrive,
  Globe,
  Settings,
  Shield,
  Binary,
  Workflow,
  Box,
  Sparkles,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import Image from 'next/image';

const ICON_MAP: Record<string, any> = {
  MessageSquare, Slack, Workflow, Layers, Sparkles, Github, Database, Globe, Zap, Cpu,
  FileJson, Box, Code, Binary, Shield, HardDrive, Terminal, Monitor, Settings
};

/**
 * APN Real-time Technical Stack Marquee - COLOUR OPTIMIZED v10.1
 * 
 * Matches high-fidelity reference image with:
 * 1. Dual-directional movement (Left/Right)
 * 2. High-contrast visibility (Removed global opacity)
 * 3. Compact rounded square item geometry (w-14 h-14)
 * 4. Real-color asset nodes
 */
export function ToolsMarquee() {
  const { data: techNodes, loading } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'TECHNOLOGY'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  // Divide nodes into two rows for the dual-directional scroll effect
  const { row1, row2 } = useMemo(() => {
    const mid = Math.ceil(techNodes.length / 2);
    return {
      row1: techNodes.slice(0, mid),
      row2: techNodes.slice(mid)
    };
  }, [techNodes]);

  if (loading && techNodes.length === 0) {
    return (
      <div className="w-full h-24 flex items-center justify-center opacity-40">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  const displayRow1 = row1.length > 0 ? row1 : [];
  const displayRow2 = row2.length > 0 ? row2 : [];

  if (displayRow1.length === 0) return null;

  return (
    <div className="w-full overflow-hidden py-6 space-y-4 select-none pointer-events-none group">
      
      {/* Row 1: Forward Motion (Left) */}
      <div className="flex whitespace-nowrap">
        <motion.div 
          className="flex gap-4 px-2"
          animate={{ x: [0, -1500] }}
          transition={{ 
            duration: 60, 
            repeat: Infinity, 
            ease: "linear" 
          }}
        >
          {[...displayRow1, ...displayRow1, ...displayRow1, ...displayRow1, ...displayRow1].map((tool, i) => {
            const IconComp = ICON_MAP[tool.icon || 'Cpu'] || Cpu;
            return (
              <div 
                key={`${tool.id}-${i}`} 
                className="w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 dark:bg-white/[0.03] dark:border-white/5 flex items-center justify-center shrink-0 overflow-hidden p-3 shadow-xl"
              >
                {tool.image ? (
                  <div className="relative w-full h-full">
                    <Image 
                      src={tool.image} 
                      alt="" 
                      fill 
                      className="object-contain"
                      unoptimized
                    />
                  </div>
                ) : (
                  <IconComp className="w-full h-full text-primary/80" />
                )}
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* Row 2: Reverse Motion (Right) */}
      <div className="flex whitespace-nowrap">
        <motion.div 
          className="flex gap-4 px-2"
          initial={{ x: -1500 }}
          animate={{ x: [-1500, 0] }}
          transition={{ 
            duration: 60, 
            repeat: Infinity, 
            ease: "linear" 
          }}
        >
          {[...displayRow2, ...displayRow2, ...displayRow2, ...displayRow2, ...displayRow2].map((tool, i) => {
            const IconComp = ICON_MAP[tool.icon || 'Cpu'] || Cpu;
            return (
              <div 
                key={`${tool.id}-${i}`} 
                className="w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 dark:bg-white/[0.03] dark:border-white/5 flex items-center justify-center shrink-0 overflow-hidden p-3 shadow-xl"
              >
                {tool.image ? (
                  <div className="relative w-full h-full">
                    <Image 
                      src={tool.image} 
                      alt="" 
                      fill 
                      className="object-contain"
                      unoptimized
                    />
                  </div>
                ) : (
                  <IconComp className="w-full h-full text-accent/80" />
                )}
              </div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
