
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

export function FoundersSection({ founders, loading }: FoundersSectionProps) {
  if (loading || founders.length === 0) return null;

  return (
    <section className="pb-24 relative z-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {founders.slice(0, 3).map((founder, idx) => (
            <motion.div
              key={founder.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              viewport={{ once: true }}
              className="h-full"
            >
              <GlassCard className="group p-8 flex items-start gap-6 rounded-[2.5rem] bg-[#082a52]/30 border-white/5 hover:border-primary/40 transition-all duration-500 shadow-2xl h-full">
                <div className="relative shrink-0">
                  <Avatar className="h-16 w-16 md:h-20 md:w-20 rounded-full border-2 border-primary/20 overflow-hidden shadow-2xl">
                    <AvatarImage 
                      src={founder.photoURL || `https://picsum.photos/seed/${founder.id}/200/200`} 
                      className="object-cover" 
                    />
                    <AvatarFallback className="font-black text-lg bg-primary/10 text-primary">
                      {founder.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </div>
                
                <div className="flex-1 space-y-4">
                  <div className="space-y-1">
                    <h4 className="font-black text-lg uppercase tracking-tight text-white leading-none">
                      {founder.name}
                    </h4>
                    <span className="inline-block px-2 py-0.5 rounded bg-primary/20 border border-primary/30 text-[8px] font-black uppercase text-primary tracking-widest mt-1">
                      {founder.designation}
                    </span>
                  </div>

                  <p className="text-[10px] italic font-medium text-white/40 leading-relaxed line-clamp-2">
                    "{founder.bio || "Operations expert ensuring smooth production nodes."}"
                  </p>

                  <div className="flex items-center gap-3 pt-2">
                    {['linkedin', 'github', 'twitter'].map((social) => {
                      const url = founder.socialLinks?.[social as keyof typeof founder.socialLinks];
                      const Icon = social === 'linkedin' ? Linkedin : social === 'github' ? Github : Twitter;
                      return (
                        <Link 
                          key={social} 
                          href={url || '#'} 
                          target="_blank" 
                          className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/20 hover:text-primary hover:border-primary/40 transition-all"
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
