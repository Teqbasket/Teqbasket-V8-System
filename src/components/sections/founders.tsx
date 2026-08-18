'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Linkedin, 
  Twitter, 
  Github,
  Zap,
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
 * Maps specific identities to hero roles as requested:
 * - Princepuneet Singh -> CO-FOUNDER & CEO
 * - Jeeva Anujan -> CO-FOUNDER & CTO
 * - Nipun Atapattu -> CO-FOUNDER & COO
 * - [Registry Search] -> CO-FOUNDER & CFO
 */
const DEFAULT_FOUNDERS: Founder[] = [
  {
    id: 'f1',
    name: 'Princepuneet Singh',
    designation: 'CO-FOUNDER & CEO',
    bio: 'Strategic orchestrator of the APN Business OS mesh.',
    photoURL: 'https://picsum.photos/seed/prince/200/200',
    socialLinks: { linkedin: '#', twitter: '#', github: '#' }
  },
  {
    id: 'f2',
    name: 'Jeeva Anujan',
    designation: 'CO-FOUNDER & CTO',
    bio: 'Lead architect of V8 technical discovery cycles.',
    photoURL: 'https://picsum.photos/seed/jeeva/200/200',
    socialLinks: { linkedin: '#', twitter: '#', github: '#' }
  },
  {
    id: 'f3',
    name: 'Nipun Atapattu',
    designation: 'CO-FOUNDER & COO',
    bio: 'Ensuring zero-latency production node delivery.',
    photoURL: 'https://picsum.photos/seed/nipun/200/200',
    socialLinks: { linkedin: '#', twitter: '#', github: '#' }
  },
  {
    id: 'f4',
    name: 'Executive Node',
    designation: 'CO-FOUNDER & CFO',
    bio: 'Orchestrating capital mesh and financial stability.',
    photoURL: 'https://picsum.photos/seed/cfo/200/200',
    socialLinks: { linkedin: '#', twitter: '#', github: '#' }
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
      { ...findPerson('Princepuneet', 0), designation: 'CO-FOUNDER & CEO' },
      { ...findPerson('Jeeva', 1), designation: 'CO-FOUNDER & CTO' },
      { ...findPerson('Nipun', 2), designation: 'CO-FOUNDER & COO' },
      { ...findPerson('CFO', 3), designation: 'CO-FOUNDER & CFO' }
    ];
  }, [founders, loading]);

  const getRoleStyles = (role: string) => {
    const r = role.toUpperCase();
    if (r.includes('CEO')) return "bg-primary/10 text-primary border-primary/20";
    if (r.includes('CTO')) return "bg-apn-cyan/10 text-apn-cyan border-apn-cyan/20";
    if (r.includes('COO')) return "bg-apn-lime/10 text-apn-lime border-apn-lime/20";
    if (r.includes('CFO')) return "bg-orange-500/10 text-orange-500 border-orange-500/20";
    return "bg-secondary/20 text-muted-foreground border-border/50";
  };

  const getIconStyles = (role: string) => {
    const r = role.toUpperCase();
    if (r.includes('CTO')) return "text-apn-cyan/60 hover:text-apn-cyan hover:bg-apn-cyan/10 border-apn-cyan/10";
    if (r.includes('COO')) return "text-apn-lime/60 hover:text-apn-lime hover:bg-apn-lime/10 border-apn-lime/10";
    if (r.includes('CFO')) return "text-orange-500/60 hover:text-orange-500 hover:bg-orange-500/10 border-orange-500/10";
    return "text-primary/60 hover:text-primary hover:bg-primary/10 border-primary/10";
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 w-full animate-fade-in-up" aria-label="APN Leadership Registry">
      {resolvedFounders.map((founder, idx) => (
        <motion.div
          key={founder.id || idx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 + (idx * 0.1), duration: 0.6 }}
        >
          <GlassCard className={cn(
            "group p-2 flex flex-row items-center gap-3 rounded-[1.5rem] transition-all duration-500 shadow-xl h-auto overflow-hidden",
            "bg-white/40 dark:bg-white/[0.03] border-border/40 dark:border-white/10 hover:border-primary/40"
          )}>
            {/* 👤 IDENTITY PHOTO NODE */}
            <div className="relative shrink-0 flex items-center justify-center p-0.5" aria-hidden="true">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary via-apn-cyan to-apn-lime opacity-0 group-hover:opacity-100 animate-spin-slow transition-opacity duration-700" />
              <div className="absolute inset-0 rounded-full border border-primary/10 animate-pulse opacity-40 group-hover:opacity-0" />

              <Avatar className="h-10 w-10 sm:h-12 sm:w-12 rounded-full border-2 border-background relative z-10 shadow-xl transition-transform duration-500 group-hover:scale-105">
                <AvatarImage src={founder.photoURL} className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                <AvatarFallback className="font-black text-xs sm:text-sm uppercase bg-primary/10 text-primary">
                  {founder.name?.charAt(0) || '?'}
                </AvatarFallback>
              </Avatar>
            </div>
            
            <div className="flex-1 space-y-0 min-w-0">
              <h3 className="font-black text-[11px] sm:text-xs uppercase tracking-tight text-foreground truncate leading-tight font-headline">
                {founder.name}
              </h3>
              <div className="flex mt-0.5">
                <Badge variant="outline" className={cn("text-[6px] sm:text-[6.5px] font-black uppercase tracking-[0.1em] px-1.5 py-0 h-auto rounded-md leading-tight", getRoleStyles(founder.designation))}>
                  {founder.designation}
                </Badge>
              </div>

              <div className="flex items-center gap-2 pt-1.5" aria-label={`${founder.name} social links`}>
                {['linkedin', 'github'].map((social) => {
                  const url = founder.socialLinks?.[social as keyof typeof founder.socialLinks];
                  const Icon = social === 'linkedin' ? Linkedin : Github;
                  if (!url) return null;
                  return (
                    <Link 
                      key={social} 
                      href={url} 
                      target="_blank" 
                      aria-label={`${founder.name} ${social} profile`}
                      className={cn("w-4 h-4 rounded-md border flex items-center justify-center transition-all bg-background/50 focus-visible:ring-2 focus-visible:ring-primary outline-none", getIconStyles(founder.designation))}
                    >
                      <Icon className="w-2.5 h-2.5" />
                    </Link>
                  );
                })}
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
