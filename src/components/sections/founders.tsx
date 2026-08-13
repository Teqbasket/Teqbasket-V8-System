'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Loader2, 
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { GlassCard } from '@/components/shared/glass';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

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

/**
 * SLIM FOUNDER COLLECTIVE
 * Optimized for pre-fold placement. Compact horizontal cards with tactile lift.
 * Responsive stack: 1 column (mobile) -> 3 columns (desktop)
 */
export function FoundersSection({ founders, loading }: FoundersSectionProps) {
  if (loading) {
    return (
      <section className="pb-20 flex justify-center">
        <div className="flex items-center gap-4">
          <Loader2 className="w-4 h-4 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Syncing Personnel...</p>
        </div>
      </section>
    );
  }

  if (founders.length === 0) return null;

  return (
    <section className="pb-16 md:pb-24 relative z-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {founders.slice(0, 3).map((founder, idx) => (
            <motion.div
              key={founder.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              viewport={{ once: true }}
              className="w-full"
            >
              <GlassCard className="group p-4 md:p-5 flex items-center gap-4 md:gap-5 rounded-[1.5rem] md:rounded-[2rem] border-primary/5 hover:border-primary/30 hover:bg-background/80 dark:hover:bg-card/80 hover:-translate-y-1 transition-all duration-500 shadow-xl hover:shadow-primary/10 h-full">
                <Avatar className="h-12 w-12 md:h-16 md:w-16 rounded-xl md:rounded-2xl border-2 border-primary/10 overflow-hidden shrink-0 shadow-inner">
                  <AvatarImage 
                    src={founder.photoURL || `https://picsum.photos/seed/${founder.id}/200/200`} 
                    className="grayscale group-hover:grayscale-0 transition-all duration-700 object-cover" 
                  />
                  <AvatarFallback className="font-black text-xs md:text-sm bg-primary/10 text-primary">
                    {founder.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                
                <div className="min-w-0 flex-1">
                  <h4 className="font-black text-sm md:text-lg tracking-tight truncate leading-none mb-1 md:mb-1.5 group-hover:text-primary transition-colors text-foreground">
                    {founder.name}
                  </h4>
                  <p className="text-[8px] md:text-[9px] font-black uppercase text-primary/60 tracking-widest truncate">
                    {founder.designation}
                  </p>
                </div>

                <div className="flex flex-col items-center justify-center p-1 md:p-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                   <ChevronRight className="w-3 h-3 md:w-4 md:h-4 text-primary" />
                   <ShieldCheck className="w-2 md:w-2.5 h-2 md:h-2.5 text-primary/40 mt-1" />
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
