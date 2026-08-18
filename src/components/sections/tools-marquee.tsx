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
 * APN Real-time Technical Stack Marquee
 * Dynamically resolves tools from the 'TECHNOLOGY' managed_content registry.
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
      <div className="w-full h-24 flex items-center justify-center opacity-20">
        <Loader2 className="w-6 h-6 animate-spin text-white" />
      </div>
    );
  }

  // Fallback items if registry is empty for initial bootstrap
  const displayRow1 = row1.length > 0 ? row1 : [];
  const displayRow2 = row2.length > 0 ? row2 : [];

  if (displayRow1.length === 0) return null;

  return (
    <div className="w-full overflow-hidden py-4 space-y-2 select-none pointer-events-none opacity-20 group">
      {/* Row 1: Forward Motion */}
      <div className="flex whitespace-nowrap">
        <motion.div 
          className="flex gap-4 px-2"
          animate={{ x: [0, -1000] }}
          transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
        >
          {[...displayRow1, ...displayRow1, ...displayRow1, ...displayRow1].map((tool, i) => {
            const IconComp = ICON_MAP[tool.icon || 'Cpu'] || Cpu;
            return (
              <div key={`${tool.id}-${i}`} className="w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden p-2.5">
                {tool.image ? (
                  <div className="relative w-full h-full">
                    <Image src={tool.image} alt="" fill className="object-contain grayscale brightness-200" />
                  </div>
                ) : (
                  <IconComp className="w-full h-full text-white" />
                )}
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* Row 2: Reverse Motion */}
      <div className="flex whitespace-nowrap">
        <motion.div 
          className="flex gap-4 px-2"
          initial={{ x: -1000 }}
          animate={{ x: [-1000, 0] }}
          transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
        >
          {[...displayRow2, ...displayRow2, ...displayRow2, ...displayRow2].map((tool, i) => {
            const IconComp = ICON_MAP[tool.icon || 'Cpu'] || Cpu;
            return (
              <div key={`${tool.id}-${i}`} className="w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden p-2.5">
                {tool.image ? (
                  <div className="relative w-full h-full">
                    <Image src={tool.image} alt="" fill className="object-contain grayscale brightness-200" />
                  </div>
                ) : (
                  <IconComp className="w-full h-full text-white" />
                )}
              </div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
