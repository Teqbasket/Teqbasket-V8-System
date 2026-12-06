'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Linkedin, 
  Github,
  Facebook,
  Instagram,
  Twitter,
  Phone,
  Mail,
  Loader2,
  Users,
  Zap,
  ShieldCheck,
  Briefcase,
  Target,
  Trophy,
  Heart,
  TrendingUp,
  Award,
  Medal,
  Crown,
  Quote
} from 'lucide-react';
import { GlassCard } from '@/components/shared/glass';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where } from 'firebase/firestore';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { normalizeStorageUrl } from '@/lib/media-utils';
import type { SocialMesh, StaffProfile } from '@/types/domain';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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

const SOCIAL_ICONS: Record<string, any> = {
  linkedin: Linkedin,
  github: Github,
  facebook: Facebook,
  instagram: Instagram,
  whatsapp: WhatsAppIcon,
  twitter: Twitter
};

export function FoundersSection({ data: propsData }: { data?: StaffProfile[] }) {
  // --- REGISTRY HANDSHAKE MESH ---
  const { data: rawFounders, loading } = useQueryMesh<StaffProfile>(
    'staff_members',
    [
      where('category', '==', 'leadership'),
      where('isPublic', '==', true),
      where('isDeleted', '==', false)
    ]
  );

  const displayFounders = useMemo(() => {
    const source = propsData || rawFounders;
    return [...source].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)).slice(0, 3);
  }, [rawFounders, propsData]);

  const getRoleStyles = (role: string) => {
    const r = (role || '').toUpperCase();
    if (r.includes('CTO')) return "bg-apn-cyan/10 text-apn-cyan border-apn-cyan/20";
    if (r.includes('COO')) return "bg-apn-lime/10 text-apn-lime border-apn-lime/20";
    if (r.includes('CFO')) return "bg-orange-500/10 text-orange-500 border-orange-500/20";
    return "bg-primary/10 text-primary border-primary/20";
  };

  const renderSocialMesh = (mesh: SocialMesh = {}) => {
    return Object.entries(mesh)
      .filter(([_, link]) => link.isVisible && link.url)
      .map(([key, link]) => {
        const Icon = SOCIAL_ICONS[key];
        if (!Icon) return null;
        return (
          <Link 
            key={key} 
            href={link.url} 
            target="_blank" 
            className="text-muted-foreground hover:text-primary transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            <Icon className="w-3.5 h-3.5" />
          </Link>
        );
      });
  };

  if (loading && displayFounders.length === 0) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-7xl mx-auto">
        {[0, 1, 2].map((i) => (
          <div key={i} className="w-full h-24 rounded-full bg-secondary/20 border border-border/50 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-7xl mx-auto animate-fade-in-up" aria-label="APN Leadership Registry">
        {displayFounders.map((founder, idx) => (
          <motion.div
            key={founder.id || idx}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1, duration: 0.8 }}
            className="w-full"
          >
            <Tooltip>
               <TooltipTrigger asChild>
                  <div className="outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-full">
                    <GlassCard className={cn(
                      "group p-2.5 flex flex-row items-center gap-5 rounded-full transition-all duration-700 shadow-2xl overflow-hidden w-full h-[96px]",
                      "bg-white/80 dark:bg-[#082A52]/20 border-border/40 dark:border-white/10 hover:border-primary/40 hover:-translate-y-1"
                    )}>
                      {/* Visual Node (Photo) */}
                      <div className="relative shrink-0 flex items-center justify-center">
                        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary via-apn-cyan to-apn-lime opacity-0 group-hover:opacity-100 animate-spin-slow transition-opacity duration-1000" />
                        <Avatar className="h-[72px] w-[72px] rounded-full border-2 border-background relative z-10 shadow-xl transition-all duration-700 group-hover:scale-105">
                          <AvatarImage src={normalizeStorageUrl(founder.photoURL)} className="object-cover transition-all duration-700 group-hover:grayscale-0 grayscale-[0.2]" />
                          <AvatarFallback className="font-black text-lg uppercase bg-primary/10 text-primary">
                            {founder.name?.charAt(0) || '?'}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                      
                      {/* Information Mesh */}
                      <div className="flex-1 space-y-1.5 min-w-0">
                        <h3 className="font-black text-sm md:text-base uppercase tracking-tight text-foreground truncate leading-none font-headline">
                          {founder.name}
                        </h3>
                        
                        <div className="flex flex-col gap-2">
                          <Badge variant="outline" className={cn("text-[7px] md:text-[8px] font-black uppercase tracking-[0.15em] px-2.5 py-0.5 h-auto rounded-full leading-none border-transparent w-fit shadow-sm", getRoleStyles(founder.designation))}>
                            {founder.designation}
                          </Badge>
                          
                          <div className="flex items-center gap-3 opacity-60 group-hover:opacity-100 transition-opacity">
                            {renderSocialMesh(founder.socialMesh)}
                          </div>
                        </div>
                      </div>

                      {/* Neural Presence Node */}
                      {founder.status === 'active' && (
                        <div className="pr-6 shrink-0 hidden sm:block">
                          <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.8)]" aria-hidden="true" />
                        </div>
                      )}
                    </GlassCard>
                  </div>
               </TooltipTrigger>
               
               {/* 🚀 DESKTOP-ONLY DISCOVERY POP-UP */}
               <TooltipContent 
                side="top" 
                sideOffset={10} 
                className="hidden md:block w-64 p-5 bg-popover text-popover-foreground rounded-[2rem] border border-border/50 shadow-2xl animate-in fade-in zoom-in duration-300 z-[200] backdrop-blur-xl"
               >
                  <div className="space-y-4">
                     <div className="flex items-center justify-between border-b border-border/50 pb-3">
                        <div className="space-y-1">
                           <p className="text-[10px] font-black uppercase tracking-tight text-foreground">{founder.name}</p>
                           <p className="text-[8px] font-bold text-apn-cyan uppercase tracking-widest">{founder.designation}</p>
                        </div>
                        <Zap className="w-4 h-4 text-apn-lime fill-current" />
                     </div>
                     
                     <div className="space-y-2">
                        <div className="flex items-center gap-2">
                           <Quote className="w-3 h-3 text-apn-cyan opacity-40" />
                           <span className="text-[8px] font-black uppercase tracking-widest text-apn-cyan">Identity Brief</span>
                        </div>
                        <p className="text-[11px] font-medium leading-relaxed text-muted-foreground italic">
                           {founder.shortIntro || "A senior orchestrator within the APN Business OS mesh, focused on high-fidelity technical delivery."}
                        </p>
                     </div>

                     <div className="pt-2 flex items-center gap-2 border-t border-border/10">
                        <ShieldCheck className="w-3 h-3 text-apn-lime" />
                        <span className="text-[7px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Verified Registry Node</span>
                     </div>
                  </div>
               </TooltipContent>
            </Tooltip>
          </motion.div>
        ))}
      </div>
      
      <style jsx global>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </TooltipProvider>
  );
}
