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
 * Precision rounded-square design with high-fidelity Light/Dark mode support.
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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full animate-fade-in-up">
      {displayFounders.map((founder, idx) => (
        <motion.div
          key={founder.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 + (idx * 0.1), duration: 0.6 }}
        >
          <GlassCard className={cn(
            "group p-5 md:p-6 flex flex-row items-center gap-5 md:gap-6 rounded-[2.5rem] transition-all duration-500 shadow-xl md:shadow-2xl h-auto min-h-0",
            "bg-background/40 dark:bg-white/[0.03] border-border/40 dark:border-white/10 hover:border-primary/40 hover:-translate-y-1 hover:shadow-primary/10 shadow-primary/5",
            "hover:shadow-[0_10px_30px_-10px_rgba(13,175,190,0.2)]"
          )}>
            {/* 👤 Identity Photo Node */}
            <div className="relative shrink-0">
              <Avatar className="h-16 w-16 md:h-20 md:w-20 rounded-[1.5rem] border-2 border-primary/5 overflow-hidden shadow-xl group-hover:scale-105 transition-transform duration-500">
                <AvatarImage 
                  src={founder.photoURL} 
                  className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700" 
                />
                <AvatarFallback className="font-black text-base bg-primary/10 text-primary uppercase">
                  {founder.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-background shadow-lg" />
            </div>
            
            {/* 📝 Narrative Node */}
            <div className="flex-1 space-y-1.5 min-w-0">
              <div className="flex flex-col gap-1">
                <h4 className="font-black text-sm md:text-base uppercase tracking-tight text-foreground truncate leading-none font-headline text-primary dark:text-foreground">
                  {founder.name}
                </h4>
                <div className="flex">
                  <Badge variant="outline" className={cn("text-[7px] md:text-[8px] font-black uppercase tracking-[0.2em] px-2.5 py-0.5 h-auto rounded-lg border leading-none transition-colors", getRoleStyles(founder.designation))}>
                    {founder.designation}
                  </Badge>
                </div>
              </div>

              <p className="text-[10px] md:text-[11px] font-medium text-muted-foreground leading-tight line-clamp-2 italic opacity-80">
                "{founder.bio}"
              </p>

              {/* Social Handshake Mesh */}
              <div className="flex items-center gap-2 pt-1">
                {['linkedin', 'github', 'twitter'].map((social) => {
                  const url = founder.socialLinks?.[social as keyof typeof founder.socialLinks];
                  const Icon = social === 'linkedin' ? Linkedin : social === 'github' ? Github : Twitter;
                  if (!url) return null;
                  return (
                    <Link 
                      key={social} 
                      href={url} 
                      target="_blank" 
                      className={cn(
                        "w-6 h-6 rounded-lg border flex items-center justify-center transition-all bg-background/50",
                        getIconStyles(founder.designation)
                      )}
                    >
                      <Icon className="w-3 h-3" />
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
