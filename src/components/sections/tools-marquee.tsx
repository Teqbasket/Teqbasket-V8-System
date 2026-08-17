'use client';

import React from 'react';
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
  Cpu as CpuIcon,
  Workflow,
  Box
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ROW_1 = [
  { icon: MessageSquare, label: 'Discord' },
  { icon: Slack, label: 'Slack' },
  { icon: Workflow, label: 'Asana' },
  { icon: Layers, label: 'Figma' },
  { icon: Sparkles, label: 'OpenAI' },
  { icon: Github, label: 'GitHub' },
  { icon: Database, label: 'Supabase' },
  { icon: Globe, label: 'Vercel' },
  { icon: Zap, label: 'Stripe' },
  { icon: Cpu, label: 'AWS' },
];

const ROW_2 = [
  { icon: Database, label: 'PostgreSQL' },
  { icon: FileJson, label: 'Excel' },
  { icon: Box, label: 'Docker' },
  { icon: Code, label: 'TypeScript' },
  { icon: Binary, label: 'C++' },
  { icon: Shield, label: 'Auth0' },
  { icon: HardDrive, label: 'Redis' },
  { icon: Terminal, label: 'Sentry' },
  { icon: Monitor, label: 'Cloudflare' },
  { icon: Settings, label: 'Terraform' },
];

import { Sparkles } from 'lucide-react';

export function ToolsMarquee() {
  return (
    <div className="w-full overflow-hidden py-12 space-y-4 select-none pointer-events-none opacity-20 group">
      {/* Row 1: Forward Motion */}
      <div className="flex whitespace-nowrap">
        <motion.div 
          className="flex gap-4 px-2"
          animate={{ x: [0, -1032] }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        >
          {[...ROW_1, ...ROW_1, ...ROW_1].map((tool, i) => (
            <div key={i} className="w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
              <tool.icon className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
          ))}
        </motion.div>
      </div>

      {/* Row 2: Reverse Motion */}
      <div className="flex whitespace-nowrap">
        <motion.div 
          className="flex gap-4 px-2"
          initial={{ x: -1032 }}
          animate={{ x: [-1032, 0] }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        >
          {[...ROW_2, ...ROW_2, ...ROW_2].map((tool, i) => (
            <div key={i} className="w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
              <tool.icon className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
