'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Linkedin, 
  Twitter, 
  Github,
} from 'lucide-react';
import { GlassCard } from '@/components/shared/glass';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface Founder {
  id: string;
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

const DEFAULT_FOUNDERS: Founder[] = [
  {
    id: 'f1',
    name: 'Jeeva Anujan',
    designation: 'FOUNDER & CEO',
    bio: 'Strategic orchestrator of the APN Business OS mesh.',
    photoURL: 'https://picsum.photos/seed/jeeva/200/200',
    socialLinks: { linkedin: '#', twitter: '#', github: '#' }
  },
  {
    id: 'f2',
    name: 'Nipun Atapattu',
    designation: 'CTO',
    bio: 'Lead architect of V8 technical discovery cycles.',
    photoURL: 'https://picsum.photos/seed/nipun/200/200',
    socialLinks: { linkedin: '#', twitter: '#', github: '#' }
  },
  {
    id: 'f3',
    name: 'Princepuneet Singh',
    designation: 'COO',
    bio: 'Ensuring zero-latency production node delivery.',
    photoURL: 'https://picsum.photos/seed/prince/200/200',
    socialLinks: { linkedin: '#', twitter: '#', github: '#' }
  }
];

/**
 * APN Personnel Pillars - QA STABILIZED
 * 
 * Precision identity cards with optimized vertical rhythm and brand highlights.
 * Compact version for 650px Hero Section synchronization.
 */
export function FoundersSection({ founders, loading }: FoundersSectionProps) {
  const displayFounders = (!loading && founders.length > 0) ? founders.slice(0, 3) : DEFAULT_FOUNDERS;

  const getRoleStyles = (role: string) => {
    const r = role.toUpperCase();
    if (r.includes('CEO') || r.includes('OWNER')) return "bg-primary/10 text-primary border-primary/20";
    if (r.includes('CTO')) return "bg-apn-cyan/10 text-apn-cyan border-apn-cyan/20";
    if (r.includes('COO')) return "bg-apn-lime/10 text-apn-lime border-apn-lime/20";
    return "bg-secondary/20 text-muted-foreground border-border/50";
  };

  const getIconStyles = (role: string) => {
    const r = role.toUpperCase();
    if (r.includes('CTO')) return "text-apn-cyan/60 hover:text-apn-cyan hover:bg-apn-cyan/10 border-apn-cyan/10";
    if (r.includes('COO')) return "text-apn-lime/60 hover:text-apn-lime hover:bg-apn-lime/10 border-apn-lime/10";
    return "text-primary/60 hover:text-primary hover:bg-primary/10 border-primary/10";
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full animate-fade-in-up" aria-label="APN Leadership Registry">
      {displayFounders.map((founder, idx) => (
        <motion.div
          key={founder.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 + (idx * 0.1), duration: 0.6 }}
        >
          <GlassCard className={cn(
            "group p-2.5 sm:p-3.5 flex flex-row items-center gap-3 sm:gap-4 rounded-[1.8rem] transition-all duration-500 shadow-lg h-auto",
            "bg-white/40 dark:bg-white/[0.03] border-border/40 dark:border-white/10 hover:border-primary/40"
          )}>
            <div className="relative shrink-0" aria-hidden="true">
              <Avatar className="h-11 w-11 sm:h-13 sm:w-13 rounded-[1rem] sm:rounded-[1.2rem] border-2 border-primary/5 overflow-hidden">
                <AvatarImage src={founder.photoURL} className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                <AvatarFallback className="font-black text-xs sm:text-sm uppercase bg-primary/10 text-primary">
                  {founder.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-background" />
            </div>
            
            <div className="flex-1 space-y-0.5 min-w-0">
              <div className="flex flex-col gap-0.5">
                <h3 className="font-black text-[11px] sm:text-xs uppercase tracking-tight text-foreground truncate leading-none font-headline">
                  {founder.name}
                </h3>
                <div className="flex">
                  <Badge variant="outline" className={cn("text-[6px] md:text-[6.5px] font-black uppercase tracking-[0.2em] px-1.5 py-0 h-auto rounded-lg leading-none", getRoleStyles(founder.designation))}>
                    {founder.designation}
                  </Badge>
                </div>
              </div>

              <p className="text-[8px] sm:text-[9px] font-medium text-muted-foreground leading-tight line-clamp-1 italic opacity-70">
                "{founder.bio}"
              </p>

              <div className="flex items-center gap-1.5 pt-0.5" aria-label={`${founder.name} social links`}>
                {['linkedin', 'github', 'twitter'].map((social) => {
                  const url = founder.socialLinks?.[social as keyof typeof founder.socialLinks];
                  const Icon = social === 'linkedin' ? Linkedin : social === 'github' ? Github : Twitter;
                  if (!url) return null;
                  return (
                    <Link 
                      key={social} 
                      href={url} 
                      target="_blank" 
                      aria-label={`${founder.name} ${social} profile`}
                      className={cn("w-4.5 h-4.5 rounded-lg border flex items-center justify-center transition-all bg-background/50 focus-visible:ring-2 focus-visible:ring-primary outline-none", getIconStyles(founder.designation))}
                    >
                      <Icon className="w-2 h-2" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </GlassCard>
        </motion.div>
      ))}
    </div>
  );
}
