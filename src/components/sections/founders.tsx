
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

/**
 * APN Personnel Registry Mesh - Hero Bottom
 * High-fidelity capsule design for executive identity nodes.
 */
export function FoundersSection({ founders, loading }: FoundersSectionProps) {
  if (loading || founders.length === 0) return null;

  // Logic Node: Resolve color protocol based on designation
  const getRoleStyles = (role: string) => {
    const r = role.toUpperCase();
    if (r.includes('CFO')) return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    if (r.includes('CTO')) return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    if (r.includes('COO')) return "bg-purple-500/10 text-purple-400 border-purple-500/20";
    return "bg-primary/10 text-primary border-primary/20";
  };

  const getIconStyles = (role: string) => {
    const r = role.toUpperCase();
    if (r.includes('CFO')) return "text-emerald-400 hover:bg-emerald-500/10";
    if (r.includes('CTO')) return "text-blue-400 hover:bg-blue-500/10";
    if (r.includes('COO')) return "text-purple-400 hover:bg-purple-500/10";
    return "text-primary hover:bg-primary/10";
  };

  return (
    <section className="pb-24 relative z-20 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {founders.slice(0, 3).map((founder, idx) => (
            <motion.div
              key={founder.id}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.6 }}
              viewport={{ once: true }}
            >
              <GlassCard className="group p-4 pr-8 flex flex-row items-center gap-5 rounded-[4rem] bg-[#051124]/60 border-white/5 hover:border-white/10 transition-all duration-500 shadow-2xl h-auto">
                {/* 👤 Identity Photo Node */}
                <div className="relative shrink-0">
                  <Avatar className="h-16 w-16 md:h-20 md:w-20 rounded-full border-2 border-white/10 overflow-hidden shadow-2xl group-hover:scale-105 transition-transform duration-500">
                    <AvatarImage 
                      src={founder.photoURL || `https://picsum.photos/seed/${founder.id}/200/200`} 
                      className="object-cover" 
                    />
                    <AvatarFallback className="font-black text-lg bg-primary/10 text-primary">
                      {founder.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </div>
                
                {/* 📝 Narrative Node */}
                <div className="flex-1 space-y-2 min-w-0">
                  <div className="space-y-1">
                    <h4 className="font-black text-[13px] md:text-sm uppercase tracking-tight text-white truncate leading-none">
                      {founder.name}
                    </h4>
                    <Badge variant="outline" className={cn("text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border", getRoleStyles(founder.designation))}>
                      {founder.designation}
                    </Badge>
                  </div>

                  <p className="text-[10px] italic font-medium text-white/50 leading-tight line-clamp-1">
                    "{founder.bio || "Operations expert ensuring smooth production nodes."}"
                  </p>

                  {/* Social Handshake Mesh */}
                  <div className="flex items-center gap-2 pt-1">
                    {['linkedin', 'github', 'twitter'].map((social) => {
                      const url = founder.socialLinks?.[social as keyof typeof founder.socialLinks];
                      const Icon = social === 'linkedin' ? Linkedin : social === 'github' ? Github : Twitter;
                      return (
                        <Link 
                          key={social} 
                          href={url || '#'} 
                          target="_blank" 
                          className={cn(
                            "w-6 h-6 rounded-full border border-white/5 flex items-center justify-center transition-all",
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
      </div>
    </section>
  );
}
