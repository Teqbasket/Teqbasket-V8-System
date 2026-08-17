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

// High-Fidelity Fallback Nodes to ensure the design mesh is always stabilized
const DEFAULT_FOUNDERS: Founder[] = [
  {
    id: 'f1',
    name: 'AMILA P. NIRMAL',
    designation: 'FOUNDER & CEO',
    bio: 'Strategic orchestrator of the APN Business OS mesh.',
    photoURL: 'https://picsum.photos/seed/amila/200/200',
    socialLinks: { linkedin: '#', twitter: '#', github: '#' }
  },
  {
    id: 'f2',
    name: 'TECHNICAL OFFICER',
    designation: 'CTO',
    bio: 'Lead architect of V8 technical discovery cycles.',
    photoURL: 'https://picsum.photos/seed/cto/200/200',
    socialLinks: { linkedin: '#', twitter: '#', github: '#' }
  },
  {
    id: 'f3',
    name: 'OPERATIONS LEAD',
    designation: 'COO',
    bio: 'Ensuring zero-latency production node delivery.',
    photoURL: 'https://picsum.photos/seed/coo/200/200',
    socialLinks: { linkedin: '#', twitter: '#', github: '#' }
  }
];

/**
 * APN Personnel Pillars - Ultra-Compact Squircle Mesh
 * Precision rounded-square design with optimized vertical footprint.
 */
export function FoundersSection({ founders, loading }: FoundersSectionProps) {
  // Use resolved staff or fallback to default design nodes
  const displayFounders = (!loading && founders.length > 0) ? founders.slice(0, 3) : DEFAULT_FOUNDERS;

  const getRoleStyles = (role: string) => {
    const r = role.toUpperCase();
    if (r.includes('CEO') || r.includes('OWNER')) return "bg-primary text-primary-foreground border-primary/20";
    if (r.includes('CFO') || r.includes('FINANCE')) return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    if (r.includes('CTO') || r.includes('TECH')) return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    if (r.includes('COO') || r.includes('OPS')) return "bg-purple-500/10 text-purple-400 border-purple-500/20";
    return "bg-primary/10 text-primary border-primary/20";
  };

  const getIconStyles = (role: string) => {
    const r = role.toUpperCase();
    if (r.includes('CFO')) return "text-emerald-400/60 hover:text-emerald-400 hover:bg-emerald-500/10 border-emerald-500/10";
    if (r.includes('CTO')) return "text-blue-400/60 hover:text-blue-400 hover:bg-blue-500/10 border-blue-500/10";
    if (r.includes('COO')) return "text-purple-400/60 hover:text-purple-400 hover:bg-purple-500/10 border-purple-500/10";
    return "text-primary/60 hover:text-primary hover:bg-primary/10 border-primary/10";
  };

  return (
    <section className="pb-10 pt-2 relative z-20 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {displayFounders.map((founder, idx) => (
            <motion.div
              key={founder.id}
              initial={{ opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05, duration: 0.6 }}
              viewport={{ once: true }}
            >
              <GlassCard className="group p-4 md:p-5 flex flex-row items-center gap-4 md:gap-5 rounded-[2.5rem] bg-[#051124]/40 border-white/5 hover:border-white/10 transition-all duration-500 shadow-2xl h-auto min-h-0">
                {/* 👤 Identity Photo Node */}
                <div className="relative shrink-0">
                  <Avatar className="h-14 w-14 md:h-16 md:w-16 rounded-[1.2rem] border-2 border-white/5 overflow-hidden shadow-2xl group-hover:scale-105 transition-transform duration-500">
                    <AvatarImage 
                      src={founder.photoURL} 
                      className="object-cover" 
                      data-ai-hint="founder portrait"
                    />
                    <AvatarFallback className="font-black text-base bg-primary/10 text-primary uppercase">
                      {founder.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-[#051124] animate-pulse" />
                </div>
                
                {/* 📝 Narrative Node */}
                <div className="flex-1 space-y-1 min-w-0">
                  <h4 className="font-black text-xs md:text-sm uppercase tracking-tight text-white truncate leading-none">
                    {founder.name}
                  </h4>
                  
                  <div className="py-0.5">
                    <Badge variant="outline" className={cn("text-[7px] font-black uppercase tracking-[0.15em] px-2 py-0.5 h-auto rounded-lg border leading-none", getRoleStyles(founder.designation))}>
                      {founder.designation}
                    </Badge>
                  </div>

                  <p className="text-[9px] md:text-[10px] italic font-medium text-white/40 leading-tight line-clamp-1">
                    "{founder.bio}"
                  </p>

                  {/* Social Handshake Mesh */}
                  <div className="flex items-center gap-2 pt-0.5">
                    {['linkedin', 'github', 'twitter'].map((social) => {
                      const url = founder.socialLinks?.[social as keyof typeof founder.socialLinks];
                      const Icon = social === 'linkedin' ? Linkedin : social === 'github' ? Github : Twitter;
                      return (
                        <Link 
                          key={social} 
                          href={url || '#'} 
                          target="_blank" 
                          className={cn(
                            "w-5 h-5 rounded-lg border flex items-center justify-center transition-all",
                            getIconStyles(founder.designation)
                          )}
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
        </div>
      </div>
    </section>
  );
}