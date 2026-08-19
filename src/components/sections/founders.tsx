'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Linkedin, 
  Github,
  Facebook,
  Instagram,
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
  status?: string;
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    github?: string;
    facebook?: string;
    instagram?: string;
    whatsapp?: string;
  };
}

interface FoundersSectionProps {
  founders: Founder[];
  loading?: boolean;
}

/**
 * APN Personnel Pillars - REAL-TIME SYNCHRONIZED
 * 
 * Recalibrated to a high-density "Small Length / Cover" format.
 * Identity photos promoted to h-16 (64px) for enhanced presence within 72px card.
 * SOCIAL MESH: Relocated beneath name node for optimized hierarchy.
 */

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.353-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.131.574-.072 1.758-.718 2.006-1.412.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-2.578l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.446 4.432-9.877 9.888-9.877 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.877-9.885 9.877m8.415-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.187-1.622c1.736.946 3.7 1.445 5.703 1.446h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

const DEFAULT_FOUNDERS: Founder[] = [
  {
    id: 'f2',
    name: 'Jeeva Anujan',
    designation: 'CO-FOUNDER & CTO',
    bio: 'Lead architect of V8 technical cycles.',
    photoURL: 'https://picsum.photos/seed/jeeva/200/200',
    status: 'offline',
    socialLinks: { linkedin: '#', github: '#', facebook: '#', instagram: '#', whatsapp: '#' }
  },
  {
    id: 'f3',
    name: 'Nipun Atapattu',
    designation: 'CO-FOUNDER & COO',
    bio: 'Zero-latency production delivery.',
    photoURL: 'https://picsum.photos/seed/nipun/200/200',
    status: 'offline',
    socialLinks: { linkedin: '#', github: '#', facebook: '#', instagram: '#', whatsapp: '#' }
  },
  {
    id: 'f1',
    name: 'Princepuneet Singh',
    designation: 'CO-FOUNDER & CFO',
    bio: 'Strategic financial orchestrator.',
    photoURL: 'https://picsum.photos/seed/prince/200/200',
    status: 'offline',
    socialLinks: { linkedin: '#', github: '#', facebook: '#', instagram: '#', whatsapp: '#' }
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
      { ...findPerson('Jeeva', 0), designation: 'CO-FOUNDER & CTO' },
      { ...findPerson('Nipun', 1), designation: 'CO-FOUNDER & COO' },
      { ...findPerson('Princepuneet', 2), designation: 'CO-FOUNDER & CFO' }
    ];
  }, [founders, loading]);

  const getRoleStyles = (role: string) => {
    const r = role.toUpperCase();
    if (r.includes('CTO')) return "bg-apn-cyan/10 text-apn-cyan border-apn-cyan/20";
    if (r.includes('COO')) return "bg-apn-lime/10 text-apn-lime border-apn-lime/20";
    if (r.includes('CFO')) return "bg-orange-500/10 text-orange-500 border-orange-500/20";
    return "bg-primary/10 text-primary border-primary/20";
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-6xl mx-auto animate-fade-in-up" aria-label="APN Leadership Registry">
      {resolvedFounders.map((founder, idx) => (
        <motion.div
          key={founder.id || idx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 + (idx * 0.1), duration: 0.6 }}
          className="w-full"
        >
          <GlassCard className={cn(
            "group p-1 flex flex-row items-center gap-3 rounded-2xl transition-all duration-500 shadow-xl overflow-hidden w-full h-[84px]",
            "bg-white/40 dark:bg-white/[0.03] border-border/40 dark:border-white/10 hover:border-primary/40"
          )}>
            {/* 👤 IDENTITY PHOTO NODE WITH ENERGY RING */}
            <div className="relative shrink-0 flex items-center justify-center p-0.5" aria-hidden="true">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary via-apn-cyan to-apn-lime opacity-0 group-hover:opacity-100 animate-spin-slow transition-opacity duration-700" />
              <div className="absolute inset-0 rounded-full border border-primary/10 animate-pulse opacity-40 group-hover:opacity-0" />

              <Avatar className="h-16 w-16 rounded-full border-2 border-background relative z-10 shadow-lg transition-transform duration-500 group-hover:scale-105">
                <AvatarImage src={founder.photoURL} className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                <AvatarFallback className="font-black text-[12px] uppercase bg-primary/10 text-primary">
                  {founder.name?.charAt(0) || '?'}
                </AvatarFallback>
              </Avatar>
            </div>
            
            <div className="flex-1 space-y-1 min-w-0 pr-2">
              <div className="flex flex-col space-y-0.5">
                <h3 className="font-black text-[11px] uppercase tracking-tight text-foreground truncate leading-tight font-headline">
                  {founder.name}
                </h3>
                
                {/* 🌐 SOCIAL MESH RELOCATED UNDER NAME */}
                <div className="flex items-center gap-2 opacity-40 group-hover:opacity-100 transition-opacity">
                  {['linkedin', 'github', 'facebook', 'instagram', 'whatsapp'].map((social) => {
                    const url = founder.socialLinks?.[social as keyof typeof founder.socialLinks];
                    if (!url) return null;
                    
                    let Icon: any;
                    switch(social) {
                      case 'linkedin': Icon = Linkedin; break;
                      case 'github': Icon = Github; break;
                      case 'facebook': Icon = Facebook; break;
                      case 'instagram': Icon = Instagram; break;
                      case 'whatsapp': Icon = WhatsAppIcon; break;
                      default: return null;
                    }

                    return (
                      <Link 
                        key={social} 
                        href={url} 
                        target="_blank" 
                        className="text-muted-foreground hover:text-primary transition-colors"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Icon className="w-2.5 h-2.5" />
                      </Link>
                    );
                  })}
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <Badge variant="outline" className={cn("text-[6px] font-black uppercase tracking-[0.1em] px-1.5 py-0 h-auto rounded-md leading-none border-transparent", getRoleStyles(founder.designation))}>
                  {founder.designation}
                </Badge>
                
                {/* Real-time Presence Node */}
                {founder.status === 'active' && (
                  <div className="flex items-center mr-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                  </div>
                )}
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
