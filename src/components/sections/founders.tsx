'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Loader2, 
  Linkedin, 
  Twitter, 
  Github,
  Mail
} from 'lucide-react';
import { GlassCard } from '@/components/shared/glass';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';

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
    <section className="pb-24 relative z-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {founders.slice(0, 3).map((founder, idx) => (
            <motion.div
              key={founder.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              viewport={{ once: true }}
              className="h-full"
            >
              <GlassCard className="group p-6 flex items-start gap-6 rounded-[2rem] border-white/5 hover:border-primary/40 hover:bg-white/[0.03] transition-all duration-500 shadow-2xl h-full">
                <div className="relative shrink-0">
                  <Avatar className="h-20 w-20 md:h-24 md:w-24 rounded-2xl border-2 border-primary/10 overflow-hidden shadow-2xl">
                    <AvatarImage 
                      src={founder.photoURL || `https://picsum.photos/seed/${founder.id}/200/200`} 
                      className="grayscale group-hover:grayscale-0 transition-all duration-700 object-cover" 
                    />
                    <AvatarFallback className="font-black text-lg bg-primary/10 text-primary">
                      {founder.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </div>
                
                <div className="flex-1 space-y-4 pt-1">
                  <div className="space-y-1.5">
                    <h4 className="font-black text-lg md:text-xl tracking-tight leading-none group-hover:text-primary transition-colors text-white">
                      {founder.name}
                    </h4>
                    <div className="inline-block px-3 py-1 rounded-lg bg-primary/10 border border-primary/20">
                      <p className="text-[8px] font-black uppercase text-apn-lime tracking-widest">
                        {founder.designation}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    {['linkedin', 'twitter', 'github'].map((social) => {
                      const url = founder.socialLinks?.[social as keyof typeof founder.socialLinks];
                      if (!url) return null;
                      const Icon = social === 'linkedin' ? Linkedin : social === 'twitter' ? Twitter : Github;
                      return (
                        <Link 
                          key={social} 
                          href={url} 
                          target="_blank" 
                          className="text-white/30 hover:text-white transition-colors"
                        >
                          <Icon className="w-3.5 h-3.5" />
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
