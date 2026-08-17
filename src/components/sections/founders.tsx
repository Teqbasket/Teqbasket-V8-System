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
 * APN Personnel Pillars - Optimized for Embedding inside Hero
 * Precision rounded-square design with ultra-compact vertical footprint.
 */
export function FoundersSection({ founders, loading }: FoundersSectionProps) {
  const displayFounders = (!loading && founders.length > 0) ? founders.slice(0, 3) : DEFAULT_FOUNDERS;

  const getRoleStyles = (role: string) => {
    const r = role.toUpperCase();
    if (r.includes('CEO') || r.includes('OWNER')) return "bg-primary text-primary-foreground border-primary/20";
    if (r.includes('CFO') || r.includes('FINANCE')) return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400";
    if (r.includes('CTO') || r.includes('TECH')) return "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:text-blue-400";
    if (r.includes('COO') || r.includes('OPS')) return "bg-purple-500/10 text-purple-600 border-purple-500/20 dark:text-purple-400";
    return "bg-primary/10 text-primary border-primary/20";
  };

  const getIconStyles = (role: string) => {
    const r = role.toUpperCase();
    if (r.includes('CFO')) return "text-emerald-600/60 hover:text-emerald-600 hover:bg-emerald-500/10 border-emerald-500/10 dark:text-emerald-400/60";
    if (r.includes('CTO')) return "text-blue-600/60 hover:text-blue-600 hover:bg-blue-500/10 border-blue-500/10 dark:text-blue-400/60";
    if (r.includes('COO')) return "text-purple-600/60 hover:text-purple-600 hover:bg-purple-500/10 border-purple-500/10 dark:text-purple-400/60";
    return "text-primary/60 hover:text-primary hover:bg-primary/10 border-primary/10";
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 w-full animate-fade-in-up delay-300">
      {displayFounders.map((founder, idx) => (
        <motion.div
          key={founder.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 + (idx * 0.1), duration: 0.6 }}
        >
          <GlassCard className="group p-3 md:p-4 flex flex-row items-center gap-3 md:gap-4 rounded-[2rem] bg-card/40 border-border/40 hover:border-primary/30 transition-all duration-500 shadow-2xl h-auto min-h-0">
            {/* 👤 Identity Photo Node */}
            <div className="relative shrink-0">
              <Avatar className="h-12 w-12 md:h-14 md:w-14 rounded-[1rem] border-2 border-primary/5 overflow-hidden shadow-2xl group-hover:scale-105 transition-transform duration-500">
                <AvatarImage 
                  src={founder.photoURL} 
                  className="object-cover" 
                />
                <AvatarFallback className="font-black text-xs bg-primary/10 text-primary uppercase">
                  {founder.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-background" />
            </div>
            
            {/* 📝 Narrative Node */}
            <div className="flex-1 space-y-0.5 min-w-0">
              <h4 className="font-black text-[10px] md:text-xs uppercase tracking-tight text-foreground truncate leading-none">
                {founder.name}
              </h4>
              
              <div className="py-0.5">
                <Badge variant="outline" className={cn("text-[6px] md:text-[7px] font-black uppercase tracking-[0.15em] px-2 py-0 h-auto rounded-md border leading-none", getRoleStyles(founder.designation))}>
                  {founder.designation}
                </Badge>
              </div>

              <p className="text-[8px] md:text-[9px] italic font-medium text-muted-foreground leading-tight line-clamp-1">
                "{founder.bio}"
              </p>

              {/* Social Handshake Mesh */}
              <div className="flex items-center gap-1.5 pt-0.5">
                {['linkedin', 'github', 'twitter'].map((social) => {
                  const url = founder.socialLinks?.[social as keyof typeof founder.socialLinks];
                  const Icon = social === 'linkedin' ? Linkedin : social === 'github' ? Github : Twitter;
                  return (
                    <Link 
                      key={social} 
                      href={url || '#'} 
                      target="_blank" 
                      className={cn(
                        "w-4 h-4 rounded-md border flex items-center justify-center transition-all",
                        getIconStyles(founder.designation)
                      )}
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