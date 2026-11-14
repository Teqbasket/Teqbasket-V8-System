'use client';

import React, { useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  Linkedin, 
  Mail, 
  Globe, 
  Play, 
  ArrowRight,
  ShieldCheck,
  Users,
  Target,
  Zap,
  Cpu,
  Trophy,
  Heart,
  Lightbulb,
  MousePointer2,
  ChevronRight,
  TrendingUp,
  Scale,
  Loader2,
  Briefcase,
  SendHorizontal,
  AlertCircle,
  Terminal,
  ExternalLink,
  Copy,
  RotateCcw
} from 'lucide-react';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where } from 'firebase/firestore';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import images from '@/app/lib/placeholder-images.json';
import { cn } from '@/lib/utils';
import { BlockRegistryMesh } from '@/components/cms/block-registry-mesh';

/**
 * APN Team Registry - DYNAMIC v10.7
 * 
 * Clinical reconstruction synchronized with the TEAM CMS registry.
 * Hardened with resilient index-independent query patterns.
 */
export default function TeamPage() {
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- REGISTRY SYNC MESH ---
  const { data: configNodes, loading: loadingConfig } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'TEAM'), 
      where('status', '==', 'published'),
      where('isDeleted', '==', false)
    ],
    1
  );

  // RESILIENT QUERY: Remove orderBy to prevent registry handshake failures and missing field exclusion.
  const { data: rawStaff, loading: loadingStaff, error: queryError } = useQueryMesh<any>(
    'staff_members',
    [
      where('isPublic', '==', true), 
      where('isDeleted', '==', false)
    ]
  );

  // Client-side sort for absolute stability across all document states.
  const staff = useMemo(() => {
    return [...rawStaff].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [rawStaff]);

  const config = configNodes[0]?.metadata || {};

  const hero = config.teamHero || {
    badge: "OUR PEOPLE. OUR STRENGTH.",
    title: "Meet the Team Behind \nAPN WebWorks",
    subtitle: "A passionate team of creators, developers, strategists and problem-solvers working together to turn ideas into real results.",
    handwritten: "Great People Build Great Things",
    bgImage: images['team-hero'].url
  };

  const stats = config.teamStats || [
    { icon: 'Users', label: "Team Members", value: "15+", color: "text-blue-500", bg: "bg-blue-500/10" },
    { icon: 'ShieldCheck', label: "Years Together", value: "5+", color: "text-green-500", bg: "bg-green-500/10" },
    { icon: 'Heart', label: "Passionate", value: "100%", color: "text-red-500", bg: "bg-red-500/10" },
    { icon: 'TrendingUp', label: "A Smarter Tomorrow", value: "1 Goal", color: "text-apn-cyan", bg: "bg-apn-cyan/10" }
  ];

  const culture = config.teamCulture || {
    title: "Our Culture",
    subtitle: "A positive, creative and growth-driven environment.",
    image: images['team-culture'].url,
    values: [
      { icon: 'Users', title: "Collaborative", desc: "We support and grow together.", color: "text-blue-500" },
      { icon: 'Lightbulb', title: "Innovative", desc: "We embrace new ideas.", color: "text-green-500" },
      { icon: 'Scale', title: "Balanced", desc: "We value work and life.", color: "text-primary" },
      { icon: 'Target', title: "Impact Driven", desc: "We create real value.", color: "text-accent" }
    ]
  };

  const founders = useMemo(() => staff.filter((s: any) => s.category === 'leadership'), [staff]);
  const coreTeam = useMemo(() => staff.filter((s: any) => s.category !== 'leadership'), [staff]);

  const ICON_MAP: Record<string, any> = {
    Users, ShieldCheck, Heart, TrendingUp, Lightbulb, Scale, Target, Briefcase, Mail, Globe, Linkedin
  };

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (err as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        
        <div className="space-y-4">
           <div className="flex justify-between items-center bg-background/50 p-4 rounded-xl border border-destructive/10">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Code</span>
              <Badge variant="destructive" className="font-mono text-[10px] uppercase">{errorCode}</Badge>
           </div>
           
           <div className="p-4 bg-background/50 rounded-xl border border-border/50">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
              <p className="text-xs font-medium text-destructive leading-relaxed font-mono whitespace-pre-wrap">{msg}</p>
           </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && (
             <Button 
              onClick={() => window.open(indexUrl, '_blank')}
              className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2"
             >
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button 
            variant="outline" 
            onClick={() => {
              navigator.clipboard.writeText(JSON.stringify({ code: errorCode, message: msg }, null, 2));
              toast({ title: "Diagnostics Copied" });
            }}
            className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest"
           >
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  if (loadingConfig || (loadingStaff && !queryError)) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
           <Loader2 className="w-12 h-12 text-primary animate-spin" />
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Syncing Team Registry...</p>
        </div>
      </PublicLayoutShell>
    );
  }

  return (
    <PublicLayoutShell>
      <main className="flex flex-col bg-background">
        
        {/* PHASE 1: HERO SECTION */}
        <section className="relative min-h-[450px] md:h-[550px] flex items-center overflow-hidden">
          <div className="absolute inset-0">
            <Image 
              src={hero.bgImage || images['team-hero'].url} 
              alt="" 
              fill 
              className="object-cover brightness-[0.4] dark:brightness-[0.25]"
              priority
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/60 to-transparent" />
          </div>
          
          <div className="max-w-7xl mx-auto w-full px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-24 pb-10">
            <div className="lg:col-span-7 space-y-6 animate-fade-in-up text-center lg:text-left">
              <p className="text-apn-lime text-[10px] font-black uppercase tracking-[0.4em]">{hero.badge}</p>
              <h1 className="text-4xl md:text-5xl lg:text-7xl font-black uppercase tracking-tighter leading-[1.0] md:leading-[0.95] font-headline text-foreground">
                 {hero.title?.split('\n').map((line: string, i: number, arr: any[]) => (
                   <React.Fragment key={i}>
                     <span className={cn(
                       i === arr.length - 1 ? "text-gradient drop-shadow-[0_0_20px_rgba(var(--apn-cyan),0.2)]" : "text-foreground"
                     )}>
                       {line}
                     </span>
                     {i < arr.length - 1 && <br className="hidden md:block" />}
                   </React.Fragment>
                 ))}
              </h1>
              
              <p className="text-sm md:text-base text-muted-foreground font-medium max-xl mx-auto lg:mx-0 leading-relaxed tracking-tight opacity-90 px-2 md:px-0">
                {hero.subtitle}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 md:gap-6 pt-4">
                <Link href="/bookings/new" className="w-full sm:w-auto">
                   <button className="w-full sm:w-auto px-8 md:px-12 h-14 bg-gradient-to-r from-apn-navy to-apn-cyan text-white text-[10px] md:text-[11px] font-black uppercase tracking-[0.25em] rounded-full flex items-center justify-center gap-4 shadow-[0_20px_50px_rgba(var(--apn-navy),0.4)] hover:-translate-y-1.5 transition-all duration-500 group relative overflow-hidden">
                      <div className="absolute inset-0 bg-white/15 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out" />
                      <SendHorizontal className="w-4 h-4 md:w-5 md:h-5 relative z-10 group-hover:translate-x-1.5 transition-transform" />
                      <span className="relative z-10">Join Our Team</span>
                   </button>
                </Link>
                <button className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 md:px-10 h-14 bg-background/20 dark:bg-white/5 backdrop-blur-md rounded-full border border-border/40 text-foreground dark:text-white hover:bg-secondary/40 transition-all font-black uppercase text-[10px] tracking-widest">
                   <div className="w-8 h-8 rounded-full border border-border/40 flex items-center justify-center">
                      <Play className="w-3 h-3 fill-current ml-0.5" />
                   </div>
                   <span>Our Team Story</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 relative hidden lg:flex flex-col items-center justify-center">
               <div className="relative transform rotate-[-12deg] mb-12">
                  <p className="font-headline italic text-4xl text-foreground/80 dark:text-white/80 opacity-60 leading-none whitespace-nowrap" style={{ fontFamily: "'Brush Script MT', cursive" }}>
                    {hero.handwritten}
                  </p>
               </div>
               <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col items-end gap-2 text-[10px] font-black uppercase tracking-[0.6em] text-foreground/20 dark:text-white/20 select-none">
                  <p>IDEAS</p><p>PEOPLE</p><p>TECHNOLOGY</p><p>GROWTH</p>
               </div>
            </div>
          </div>
        </section>

        {/* PHASE 2: OUR FOUNDERS */}
        <section className="py-12 px-6">
          <div className="max-w-7xl mx-auto space-y-12">
             <div className="text-center space-y-2">
                <div className="flex items-center justify-center gap-4">
                   <div className="h-[2px] w-8 bg-primary/20" />
                   <h2 className="text-3xl font-black tracking-tight uppercase">Our Founders</h2>
                   <div className="h-[2px] w-8 bg-primary/20" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">The visionaries behind APN WebWorks</p>
             </div>

             {queryError ? (
                <div className="py-12 text-center space-y-6">
                  <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
                  <div className="space-y-2">
                    <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
                    <p className="text-xs font-medium text-muted-foreground">The technical discovery mesh for team members could not be established.</p>
                  </div>
                  {renderDiagnosticPanel(queryError)}
                  <Button variant="outline" className="mt-6 rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive" onClick={() => window.location.reload()}>
                    <RotateCcw className="w-4 h-4" /> Retry Handshake
                  </Button>
                </div>
             ) : founders.length === 0 ? (
                <div className="py-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] opacity-40">
                   <Users className="w-12 h-12 mx-auto mb-4" />
                   <p className="text-sm font-black uppercase tracking-widest">Founders Node Quiescent</p>
                </div>
             ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {founders.map((founder: any, i: number) => (
                    <GlassCard key={i} className="p-0 border-border/40 hover:border-primary/30 transition-all duration-500 overflow-hidden flex flex-col group rounded-[2rem] bg-card/60 shadow-xl">
                      <div className="relative aspect-[4/5] w-full overflow-hidden bg-secondary/20">
                          <Avatar className="h-full w-full rounded-none">
                            <AvatarImage src={founder.photoURL} className="object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 group-hover:scale-105" />
                            <AvatarFallback className="text-6xl font-black bg-primary/10 text-primary">{founder.name?.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80" />
                      </div>
                      <div className="p-8 space-y-4 -mt-16 relative z-10 bg-background/90 backdrop-blur-xl mx-4 mb-4 rounded-3xl border border-white/10 shadow-2xl">
                          <div className="space-y-1">
                            <h3 className="text-xl font-black tracking-tight uppercase leading-none">{founder.name}</h3>
                            <p className="text-[10px] font-black text-apn-cyan uppercase tracking-widest">{founder.designation}</p>
                          </div>
                          <p className="text-xs font-medium text-muted-foreground italic leading-relaxed line-clamp-3">"{founder.bio}"</p>
                          <div className="flex gap-2.5 pt-2">
                            {founder.socialMesh?.linkedin?.url && (
                              <Link href={founder.socialMesh.linkedin.url} target="_blank" className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all"><Linkedin className="w-4 h-4" /></Link>
                            )}
                            <button className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all"><Mail className="w-4 h-4" /></button>
                          </div>
                      </div>
                    </GlassCard>
                  ))}
                </div>
             )}
          </div>
        </section>

        {/* PHASE 3: CORE TEAM */}
        <section className="py-12 px-6 bg-secondary/5 border-y border-border/30">
          <div className="max-w-7xl mx-auto space-y-10">
             <div className="text-center space-y-2">
                <div className="flex items-center justify-center gap-4">
                   <div className="h-[2px] w-8 bg-primary/20" />
                   <h2 className="text-2xl font-black tracking-tight uppercase">Our Core Team</h2>
                   <div className="h-[2px] w-8 bg-primary/20" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">A talented team making it all happen</p>
             </div>

             {coreTeam.length === 0 && !queryError ? (
                <div className="py-12 text-center opacity-40 uppercase font-black text-xs tracking-widest">Team mesh pending synchronization</div>
             ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-5">
                  {coreTeam.map((member: any, i: number) => (
                    <div key={i} className="space-y-4 group text-center bg-card/40 p-4 rounded-3xl border border-border/40 shadow-lg hover:border-primary/20 transition-all duration-500">
                      <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-border/40 shadow-inner bg-secondary/10">
                          <Avatar className="h-full w-full rounded-none">
                            <AvatarImage src={member.photoURL} className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                            <AvatarFallback className="text-2xl font-black bg-primary/5 text-primary/40">{member.name?.charAt(0)}</AvatarFallback>
                          </Avatar>
                      </div>
                      <div className="space-y-1">
                          <p className="text-xs font-black tracking-tight truncate uppercase">{member.name}</p>
                          <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest leading-none">{member.designation}</p>
                      </div>
                      <div className="flex justify-center gap-2 pt-1 border-t border-border/10">
                          {member.socialMesh?.linkedin?.url && (
                            <Link href={member.socialMesh.linkedin.url} target="_blank" className="w-7 h-7 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white transition-all"><Linkedin className="w-3.5 h-3.5" /></Link>
                          )}
                          <button className="w-7 h-7 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white transition-all"><Mail className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  ))}
                </div>
             )}
          </div>
        </section>

        {/* DYNAMIC REGISTRY PROJECTION: TEAM MESH */}
        <BlockRegistryMesh page="TEAM" className="py-4" />

        {/* PHASE 4: STATS BAR */}
        <section className="py-10 px-6">
           <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.map((stat: any, i: number) => {
                const Icon = ICON_MAP[stat.icon] || Users;
                return (
                  <div key={i} className="flex items-center gap-4 group justify-center sm:justify-start">
                     <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border group-hover:scale-110 transition-transform shadow-inner shrink-0 bg-primary/5 border-white/10")}>
                        <Icon className={cn("w-6 h-6 text-primary")} />
                     </div>
                     <div>
                        <p className="text-2xl font-black tracking-tighter text-foreground leading-none">{stat.value}</p>
                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mt-1 opacity-60 leading-none">{stat.label}</p>
                     </div>
                  </div>
                );
              })}
           </div>
        </section>

        {/* PHASE 5: CULTURE SECTION */}
        <section className="py-16 px-6">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
             <div className="relative group">
                <div className="relative aspect-[16/10] rounded-[3rem] overflow-hidden shadow-3xl border border-border/40">
                   <Image src={culture.image || images['team-culture'].url} alt="" fill className="object-cover transition-transform duration-1000 group-hover:scale-105" unoptimized />
                   <div className="absolute inset-0 bg-black/40" />
                   <div className="absolute inset-0 flex items-center justify-center p-8">
                      <p className="text-3xl md:text-5xl font-black text-white italic tracking-tighter leading-tight uppercase font-headline -rotate-3 text-center">
                         Good Ideas <br /> Great <br /> <span className="text-apn-lime">People</span>
                      </p>
                   </div>
                </div>
             </div>

             <div className="space-y-10">
                <div className="space-y-4">
                   <div className="flex items-center gap-4">
                      <h2 className="text-3xl font-black tracking-tighter uppercase leading-none">{culture.title}</h2>
                      <div className="h-px w-12 bg-primary/30" />
                   </div>
                   <p className="text-sm font-medium text-muted-foreground">{culture.subtitle}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                   {culture.values?.map((val: any, i: number) => {
                     const Icon = ICON_MAP[val.icon] || Users;
                     return (
                       <div key={i} className="flex gap-4 group">
                          <div className={cn("w-11 h-11 rounded-2xl bg-secondary/30 flex items-center justify-center border border-border/40 shrink-0 transition-all group-hover:bg-background group-hover:shadow-xl", val.color || "text-primary")}>
                             <Icon className="w-5 h-5" />
                          </div>
                          <div className="space-y-1">
                             <h4 className="font-black text-xs uppercase tracking-tight">{val.title}</h4>
                             <p className="text-[11px] font-medium text-muted-foreground leading-relaxed">{val.desc}</p>
                          </div>
                       </div>
                     );
                   })}
                </div>
             </div>
          </div>
        </section>

        {/* TERMINUS NODE */}
        <div className="py-16 text-center opacity-30 select-none border-t border-border/20">
           <ShieldCheck className="w-8 h-8 text-primary mx-auto mb-6" />
           <p className="text-[10px] font-black uppercase tracking-[0.6em]">
             APN-TEAM-STABILIZED • GLOBAL BUSINESS OS MESH
           </p>
        </div>
      </main>
    </PublicLayoutShell>
  );
}
