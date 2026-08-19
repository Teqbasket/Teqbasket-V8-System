'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Linkedin, 
  Github,
} from 'lucide-react';
import { GlassCard } from '@/components/shared/glass';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface Founder {
  id: string;
  uid?: string;
  name: string;
  designation: string;
  bio: string;
  photoURL?: string;
  status?: string;
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    github?: string;
  };
}

interface FoundersSectionProps {
  founders: Founder[];
  loading?: boolean;
}

/**
 * APN Personnel Pillars - REAL-TIME SYNCHRONIZED
 * 
 * Recalibrated to a high-density "Small Length / Cover" format.
 * Identity photos promoted to h-16 (64px) for enhanced presence within 72px card.
 * ORDER: 1. Jeeva Anujan (CTO), 2. Nipun Atapattu (COO), 3. Princepuneet Singh (CFO)
 */
const DEFAULT_FOUNDERS: Founder[] = [
  {
    id: 'f2',
    name: 'Jeeva Anujan',
    designation: 'CO-FOUNDER & CTO',
    bio: 'Lead architect of V8 technical cycles.',
    photoURL: 'https://picsum.photos/seed/jeeva/200/200',
    status: 'offline',
    socialLinks: { linkedin: '#', github: '#' }
  },
  {
    id: 'f3',
    name: 'Nipun Atapattu',
    designation: 'CO-FOUNDER & COO',
    bio: 'Zero-latency production delivery.',
    photoURL: 'https://picsum.photos/seed/nipun/200/200',
    status: 'offline',
    socialLinks: { linkedin: '#', github: '#' }
  },
  {
    id: 'f1',
    name: 'Princepuneet Singh',
    designation: 'CO-FOUNDER & CFO',
    bio: 'Strategic financial orchestrator.',
    photoURL: 'https://picsum.photos/seed/prince/200/200',
    status: 'offline',
    socialLinks: { linkedin: '#', github: '#' }
  }
];

export function FoundersSection({ founders, loading }: FoundersSectionProps) {
  const resolvedFounders = useMemo(() => {
    if (loading || founders.length === 0) return DEFAULT_FOUNDERS;

    const findPerson = (namePart: string, fallbackIdx: number) => {
      const found = founders.find(f => f.name?.toLowerCase().includes(namePart.toLowerCase()));
      return found ? { ...found } : DEFAULT_FOUNDERS[fallbackIdx];
    };

    return [
      { ...findPerson('Jeeva', 0), designation: 'CO-FOUNDER & CTO' },
      { ...findPerson('Nipun', 1), designation: 'CO-FOUNDER & COO' },
      { ...findPerson('Princepuneet', 2), designation: 'CO-FOUNDER & CFO' }
    ];
  }, [founders, loading]);

  const getRoleStyles = (role: string) => {
    const r = role.toUpperCase();
    if (r.includes('CTO')) return "bg-apn-cyan/10 text-apn-cyan border-apn-cyan/20";
    if (r.includes('COO')) return "bg-apn-lime/10 text-apn-lime border-apn-lime/20";
    if (r.includes('CFO')) return "bg-orange-500/10 text-orange-500 border-orange-500/20";
    return "bg-primary/10 text-primary border-primary/20";
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-6xl mx-auto animate-fade-in-up" aria-label="APN Leadership Registry">
      {resolvedFounders.map((founder, idx) => (
        <motion.div
          key={founder.id || idx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 + (idx * 0.1), duration: 0.6 }}
          className="w-full"
        >
          <GlassCard className={cn(
            "group p-1 flex flex-row items-center gap-3 rounded-2xl transition-all duration-500 shadow-xl overflow-hidden w-full h-[72px]",
            "bg-white/40 dark:bg-white/[0.03] border-border/40 dark:border-white/10 hover:border-primary/40"
          )}>
            {/* 👤 IDENTITY PHOTO NODE WITH ENERGY RING - Enlarged to h-16 */}
            <div className="relative shrink-0 flex items-center justify-center p-0.5" aria-hidden="true">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary via-apn-cyan to-apn-lime opacity-0 group-hover:opacity-100 animate-spin-slow transition-opacity duration-700" />
              <div className="absolute inset-0 rounded-full border border-primary/10 animate-pulse opacity-40 group-hover:opacity-0" />

              <Avatar className="h-16 w-16 rounded-full border-2 border-background relative z-10 shadow-lg transition-transform duration-500 group-hover:scale-105">
                <AvatarImage src={founder.photoURL} className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                <AvatarFallback className="font-black text-[12px] uppercase bg-primary/10 text-primary">
                  {founder.name?.charAt(0) || '?'}
                </AvatarFallback>
              </Avatar>
            </div>
            
            <div className="flex-1 space-y-0.5 min-w-0 pr-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-black text-[11px] uppercase tracking-tight text-foreground truncate leading-tight font-headline">
                  {founder.name}
                </h3>
                <div className="flex items-center gap-1.5 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity">
                  {['linkedin', 'github'].map((social) => {
                    const url = founder.socialLinks?.[social as keyof typeof founder.socialLinks];
                    const Icon = social === 'linkedin' ? Linkedin : Github;
                    if (!url) return null;
                    return (
                      <Link 
                        key={social} 
                        href={url} 
                        target="_blank" 
                        className="text-muted-foreground hover:text-primary transition-colors"
                      >
                        <Icon className="w-3 h-3" />
                      </Link>
                    );
                  })}
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <Badge variant="outline" className={cn("text-[6px] font-black uppercase tracking-[0.1em] px-1.5 py-0 h-auto rounded-md leading-none border-transparent", getRoleStyles(founder.designation))}>
                  {founder.designation}
                </Badge>
                
                {/* Real-time Presence Node */}
                {founder.status === 'active' && (
                  <div className="flex items-center mr-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                  </div>
                )}
              </div>
            </div>
          </GlassCard>
        </motion.div>
      ))}
      
      <style jsx global>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 4s linear infinite;
        }
      `}</style>
    </div>
  );
}
