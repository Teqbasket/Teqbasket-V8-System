'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  Linkedin, 
  Twitter, 
  Github, 
  ArrowRight,
  ShieldCheck,
  User,
  Mail,
  Cpu
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlassSurface } from '@/components/shared/glass';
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

export function FoundersSection({ founders, loading }: FoundersSectionProps) {
  if (loading) {
    return (
      <section className="py-32 flex justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Synchronizing Identity Mesh...</p>
        </div>
      </section>
    );
  }

  if (founders.length === 0) return null;

  return (
    <section className="py-32 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 space-y-20">
        {/* Header Node */}
        <div className="text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-primary uppercase tracking-[0.3em]">
             <Cpu className="w-3 h-3" /> The Neural Collective
          </div>
          <h2 className="text-5xl md:text-6xl font-black tracking-tighter text-gradient leading-none">
            Founded on Precision.
          </h2>
          <p className="text-muted-foreground text-lg font-medium max-w-xl mx-auto leading-relaxed">
            The elite orchestrators defining the future of global operational intelligence and planetary-scale production.
          </p>
        </div>

        {/* Founders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-16">
          {founders.slice(0, 3).map((founder, idx) => (
            <motion.div
              key={founder.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.8 }}
              viewport={{ once: true }}
            >
              <GlassCard className="group p-0 overflow-hidden border-primary/5 hover:border-primary/20 hover:-translate-y-2 transition-all duration-500 shadow-2xl h-full flex flex-col">
                {/* Photo Node */}
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image 
                    src={founder.photoURL || `https://picsum.photos/seed/${founder.id}/800/1000`} 
                    alt={founder.name}
                    fill
                    className="object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 group-hover:scale-105"
                    data-ai-hint="founder professional portrait"
                  />
                  
                  {/* Social Reveal Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-8">
                    <div className="flex gap-3">
                      {founder.socialLinks?.linkedin && (
                        <Link href={founder.socialLinks.linkedin} target="_blank" className="p-3 bg-white/20 backdrop-blur-3xl rounded-xl hover:bg-white hover:text-primary transition-all shadow-xl">
                          <Linkedin className="w-5 h-5" />
                        </Link>
                      )}
                      {founder.socialLinks?.twitter && (
                        <Link href={founder.socialLinks.twitter} target="_blank" className="p-3 bg-white/20 backdrop-blur-3xl rounded-xl hover:bg-white hover:text-primary transition-all shadow-xl">
                          <Twitter className="w-5 h-5" />
                        </Link>
                      )}
                      {founder.socialLinks?.github && (
                        <Link href={founder.socialLinks.github} target="_blank" className="p-3 bg-white/20 backdrop-blur-3xl rounded-xl hover:bg-white hover:text-primary transition-all shadow-xl">
                          <Github className="w-5 h-5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                {/* Content Node */}
                <div className="p-10 space-y-6 flex-1 flex flex-col">
                  <div className="space-y-1">
                    <h3 className="text-3xl font-black tracking-tight group-hover:text-primary transition-colors">
                      {founder.name}
                    </h3>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/70">
                      {founder.designation}
                    </p>
                  </div>
                  
                  <p className="text-sm font-medium text-muted-foreground leading-relaxed line-clamp-4 flex-1">
                    {founder.bio || "This identity node is currently synchronizing professional narrative with the global mesh."}
                  </p>

                  <div className="pt-8 border-t border-border/10 flex items-center justify-between">
                     <span className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground group-hover:text-primary transition-colors flex items-center gap-2">
                        Initialize Protocol <ArrowRight className="w-3 h-3" />
                     </span>
                     <ShieldCheck className="w-5 h-5 text-primary/20 group-hover:text-primary transition-colors" />
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* Global Access Link */}
        <div className="text-center pt-10">
          <Link href="/team" className="inline-flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground hover:text-primary transition-all group">
            Explore the Full Collective 
            <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
