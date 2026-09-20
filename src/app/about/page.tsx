
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Play, 
  CheckCircle2, 
  Target, 
  Eye, 
  Heart, 
  Globe, 
  ArrowRight,
  Briefcase,
  Users,
  Trophy,
  ShieldCheck,
  Zap,
  ExternalLink,
  ChevronRight,
  Loader2
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, limit } from 'firebase/firestore';
import images from '@/app/lib/placeholder-images.json';

const ICON_MAP: Record<string, any> = {
  Briefcase, Users, Trophy, ShieldCheck, Target, Eye, Heart, Zap, Globe
};

/**
 * APN About Us - Dynamic Orchestration v3.8
 * 
 * Clinical public viewport synchronized with the CMS About Registry.
 * Features recalibrated "From Ideas to Impact" with brand gradient mixing.
 */
export default function AboutPage() {
  const { data: nodes, loading } = useQueryMesh<any>(
    'managed_content',
    [where('category', '==', 'ABOUT'), where('status', '==', 'published'), limit(1)]
  );

  const aboutNode = nodes[0];
  const meta = aboutNode?.metadata || {};

  // Fallback defaults if no registry node is resolved
  const hero = meta.aboutHero || { 
    badge: 'ABOUT US', 
    title: 'More Than a \nDevelopment Company', 
    subtitle: 'APN WebWorks is a technology partner helping businesses around the world turn ideas into real solutions.'
  };
  
  const stats = meta.aboutStats || [
    { label: 'Projects Delivered', value: '100+', icon: 'Briefcase' },
    { label: 'Happy Clients', value: '50+', icon: 'Users' },
    { label: 'Years Experience', value: '5+', icon: 'Trophy' },
    { label: 'Client Satisfaction', value: '99.9%', icon: 'ShieldCheck' },
  ];

  const who = meta.whoWeAre || {
    badge: '+ WHO WE ARE',
    title: 'Building Digital Solutions for a Better Tomorrow',
    description: 'APN WebWorks is a full-service IT solutions company focused on web development, mobile apps, ERP systems and digital growth solutions.',
    imageMain: images['about-office'].url,
    imageSecondary: images['about-team-work'].url,
    pillars: [
      { title: 'Our Mission', desc: 'To empower businesses with reliable and innovative technology solutions.', icon: 'Target' },
      { title: 'Our Vision', desc: 'To be a global leader in digital transformation for businesses of all sizes.', icon: 'Eye' },
      { title: 'Our Values', desc: 'Integrity, quality, innovation and long-term partnerships.', icon: 'Heart' },
    ]
  };

  const timeline = meta.journey || [
    { year: '2020', title: 'Started with a vision to help businesses go digital!' },
    { year: '2021', title: 'Delivered our first major projects' },
    { year: '2022', title: 'Expanded our team and services' },
    { year: '2024', title: 'Worked with clients across multiple countries' },
    { year: '2026', title: 'Continuing to build a smarter, more connected future' },
  ];

  const globalPresence = meta.globalPresence || {
    title: 'Working with Clients Worldwide',
    description: "From local businesses to international brands, we're proud to support clients across the globe.",
    bgImage: '',
    locations: [
      { country: 'Canada', count: '40+', flag: '🇨🇦' },
      { country: 'USA', count: '25+', flag: '🇺🇸' },
      { country: 'UK', count: '15+', flag: '🇬🇧' },
      { country: 'Other Regions', count: '20+', flag: '🌐' },
    ]
  };

  const techStack = [
    { name: 'Next.js', img: images['tech-nextjs'] },
    { name: 'React', img: images['tech-react'] },
    { name: 'Node.js', img: images['tech-nodejs'] },
    { name: 'Firebase', img: images['tech-firebase'] },
    { name: 'AWS', img: images['tech-aws'] },
    { name: 'Google Cloud', img: images['tech-gcloud'] },
    { name: 'Stripe', img: images['tech-stripe'] },
    { name: 'MongoDB', img: images['tech-mongodb'] },
    { name: 'Vercel', img: images['tech-vercel'] },
    { name: 'Docker', img: images['tech-docker'] },
  ];

  // Journey Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { scale: 0, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 260,
        damping: 20
      }
    }
  };

  const lineVariants = {
    hidden: { width: 0 },
    visible: { 
      width: "100%",
      transition: { duration: 1.5, ease: "easeInOut" }
    }
  };

  if (loading) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
           <Loader2 className="w-12 h-12 text-primary animate-spin" />
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Syncing About Mesh...</p>
        </div>
      </PublicLayoutShell>
    );
  }

  return (
    <PublicLayoutShell>
      <main className="flex flex-col bg-background">
        
        {/* PHASE 1: HERO SECTION - FIXED BRAND BACKGROUND */}
        <section className="relative h-[650px] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0">
            <Image 
              src={images['about-hero-bg'].url} 
              alt="" 
              fill 
              className="object-cover brightness-[0.4]"
              priority
              data-ai-hint="night city"
              unoptimized
            />
            {/* STRENGTHENED OVERLAY: Ensures white text visibility in Light Mode */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-transparent" />
            <div className="absolute inset-0 bg-black/20" />
          </div>
          
          <div className="max-w-7xl mx-auto w-full px-6 relative z-10 flex flex-col md:flex-row justify-between items-end pb-20">
            <div className="max-w-2xl space-y-6 text-left">
              <Badge variant="outline" className="bg-primary/10 text-apn-lime border-apn-lime/40 text-[10px] uppercase font-black tracking-widest px-4 h-8 backdrop-blur-md">
                {hero.badge}
              </Badge>
              <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white uppercase leading-none whitespace-pre-wrap drop-shadow-2xl">
                {hero.title}
              </h1>
              <p className="text-lg text-white/90 font-medium max-xl leading-relaxed drop-shadow-md">
                {hero.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-8 pt-4">
                <button className="flex items-center gap-4 text-white hover:text-apn-cyan transition-colors group">
                  <div className="w-12 h-12 rounded-full border-2 border-white/60 flex items-center justify-center group-hover:border-apn-cyan group-hover:scale-110 transition-all bg-black/20 backdrop-blur-sm">
                    <Play className="w-5 h-5 fill-current" />
                  </div>
                  <span className="text-xs font-black uppercase tracking-widest">Watch Our Story</span>
                </button>
                <div className="flex gap-4 text-[10px] font-black uppercase tracking-widest text-white/60">
                  <span>People</span> • <span>Process</span> • <span>Progress</span>
                </div>
              </div>
            </div>

            <div className="hidden lg:block text-right pb-10">
               <div className="space-y-2 text-white/20 dark:text-white/10 font-black text-3xl leading-none uppercase select-none">
                  <p>IDEAS</p>
                  <p>TECHNOLOGY</p>
                  <p>PEOPLE</p>
                  <p>A BRIGHTER</p>
                  <p>TOMORROW</p>
               </div>
            </div>
          </div>
        </section>

        {/* PHASE 2: STATS BAR */}
        <section className="bg-background py-10 border-y border-border/40 relative z-20 -mt-10">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat: any, i: number) => {
              const Icon = ICON_MAP[stat.icon] || Briefcase;
              return (
                <div key={i} className="flex items-center gap-5 group">
                  <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center border border-primary/10 group-hover:scale-110 group-hover:bg-primary transition-all duration-500 shadow-inner">
                    <Icon className="w-6 h-6 text-primary group-hover:text-white transition-colors" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-2xl font-black tracking-tighter text-foreground">{stat.value}</p>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-80">{stat.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* PHASE 3: WHO WE ARE */}
        <section className="py-24 px-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="relative group">
             <div className="relative aspect-[4/5] w-full rounded-[3rem] overflow-hidden shadow-2xl border-8 border-background z-10">
                <Image src={who.imageMain || images['about-office'].url} alt="" fill className="object-cover" data-ai-hint="office interior" unoptimized />
             </div>
             <div className="absolute -bottom-10 -right-10 aspect-square w-2/3 rounded-[3rem] overflow-hidden shadow-3xl border-8 border-background z-20 hidden md:block">
                <Image src={who.imageSecondary || images['about-team-work'].url} alt="" fill className="object-cover" data-ai-hint="team collaborating" unoptimized />
             </div>
             <div className="absolute bottom-6 left-6 z-30 bg-background/90 backdrop-blur-xl p-6 rounded-3xl border border-border/50 shadow-2xl flex items-center gap-4">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                   <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                   <p className="text-xs font-black uppercase leading-tight">A Team</p>
                   <p className="text-[10px] font-medium text-muted-foreground">That Cares</p>
                </div>
             </div>
          </div>

          <div className="space-y-10">
             <div className="space-y-4">
                <Badge variant="outline" className="text-apn-lime border-apn-lime/20 uppercase font-black px-4 h-7 text-[9px]">{who.badge}</Badge>
                <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground leading-none">
                   {who.title.split('for a').map((part: string, i: number) => (
                     <React.Fragment key={i}>
                       {i === 0 ? part : <><br />for a <span className="text-apn-cyan">{part.trim()}</span></>}
                     </React.Fragment>
                   ))}
                </h2>
                <p className="text-sm md:text-base text-muted-foreground font-medium leading-relaxed">
                   {who.description}
                </p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6">
                {who.pillars.map((pillar: any, i: number) => {
                  const Icon = ICON_MAP[pillar.icon] || Target;
                  return (
                    <div key={i} className="space-y-4 text-center md:text-left">
                       <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center border border-primary/10 mx-auto md:mx-0">
                          <Icon className="w-5 h-5 text-primary" />
                       </div>
                       <h4 className="text-sm font-black uppercase tracking-widest">{pillar.title}</h4>
                       <p className="text-[11px] text-muted-foreground leading-relaxed font-medium">{pillar.desc}</p>
                    </div>
                  );
                })}
             </div>
          </div>
        </section>

        {/* PHASE 4: OUR JOURNEY (TIMELINE) - ROUNDED 4 CORNER SHAPE WITH ANIMATION */}
        <section className="px-6 mb-24">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={containerVariants}
            className="max-w-7xl mx-auto bg-[#051426] text-white py-16 px-10 md:px-20 rounded-[4rem] overflow-hidden shadow-3xl relative"
          >
             <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10">
                <div className="space-y-4">
                   <p className="text-[10px] font-black uppercase tracking-[0.4em] text-apn-lime">OUR JOURNEY</p>
                   <h2 className="text-4xl md:text-6xl font-black tracking-tighter uppercase leading-none">
                      From Ideas to <span className="text-gradient">Impact</span>
                   </h2>
                   <p className="text-white/60 font-medium text-base">A journey of continuous learning, innovation and growth.</p>
                </div>
                <Link href="/portfolio">
                  <GlassButton className="bg-white/5 border-white/10 text-white rounded-full h-14 px-10 gap-4 group">
                    Our Full Story
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                  </GlassButton>
                </Link>
             </div>

             <div className="relative pt-12 pb-4">
                {/* Animated Timeline Line */}
                <motion.div 
                  variants={lineVariants}
                  className="absolute top-[52px] left-0 h-[1px] bg-white/20 origin-left" 
                />
                
                <div className="grid grid-cols-1 md:grid-cols-5 gap-12 relative z-10">
                   {timeline.map((item: any, i: number) => (
                     <motion.div 
                        key={i} 
                        variants={itemVariants}
                        className="space-y-6 group"
                     >
                        <div className="flex flex-col items-center md:items-start gap-4">
                           <div className="w-4 h-4 rounded-full bg-apn-lime border-4 border-[#051426] shadow-[0_0_15px_rgba(165,190,18,0.5)] group-hover:scale-125 transition-transform" />
                           <span className="text-3xl font-black tracking-tighter">{item.year}</span>
                        </div>
                        <p className="text-[11px] font-medium text-white/50 leading-relaxed pr-4 line-clamp-3">{item.title}</p>
                     </motion.div>
                   ))}
                </div>
             </div>
          </motion.div>
        </section>

        {/* PHASE 5: TECHNOLOGIES */}
        <section className="py-24 px-6 max-w-7xl mx-auto space-y-16">
           <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10">
              <div className="space-y-4">
                 <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">+ TECHNOLOGIES WE WORK WITH</p>
                 <h2 className="text-3xl md:text-5xl font-black tracking-tighter uppercase">Modern Tools for Modern Solutions</h2>
                 <p className="text-muted-foreground font-medium">We use the latest technologies to deliver secure, scalable and high-performance solutions.</p>
              </div>
              <Link href="/services" className="text-[10px] font-black uppercase tracking-[0.2em] text-primary hover:gap-4 transition-all flex items-center gap-2 group">
                 View All Technologies <ArrowRight className="w-4 h-4 group-hover:translate-x-1" />
              </Link>
           </div>

           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-10 gap-6">
              {techStack.map((tech, i) => (
                <div key={i} className="group flex flex-col items-center gap-3">
                   <div className="w-16 h-16 rounded-2xl bg-secondary/30 border border-border/40 flex items-center justify-center p-3 group-hover:scale-110 group-hover:border-primary/40 transition-all duration-500 shadow-sm">
                      <div className="relative w-full h-full">
                         <Image src={tech.img.url} alt={tech.name} fill className="object-contain" unoptimized />
                      </div>
                   </div>
                   <span className="text-[9px] font-black uppercase tracking-widest opacity-40 group-hover:opacity-100 transition-opacity">{tech.name}</span>
                </div>
              ))}
           </div>
        </section>

        {/* PHASE 6: GLOBAL PRESENCE */}
        <section className="py-24 bg-secondary/5 border-t border-border/40">
           <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
              <div className="space-y-10">
                 <div className="space-y-4">
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">+ OUR GLOBAL PRESENCE</p>
                    <h2 className="text-4xl md:text-6xl font-black tracking-tighter uppercase leading-none">{globalPresence.title}</h2>
                    <p className="text-muted-foreground text-lg font-medium leading-relaxed">
                       {globalPresence.description}
                    </p>
                 </div>

                 <div className="grid grid-cols-2 gap-8">
                    {globalPresence.locations.map((loc: any, i: number) => (
                      <div key={i} className="flex items-center gap-4">
                         <span className="text-3xl">{loc.flag}</span>
                         <div>
                            <p className="text-sm font-black tracking-tight">{loc.country}</p>
                            <p className="text-[10px] font-bold text-primary uppercase tracking-widest">{loc.count} Clients</p>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>

              <div className="relative">
                 <div className="aspect-[4/3] w-full rounded-[3rem] overflow-hidden border border-border/50 relative bg-background/40 backdrop-blur-3xl p-12">
                    {/* Dynamic Background Image Support */}
                    {globalPresence.bgImage ? (
                      <Image src={globalPresence.bgImage} alt="" fill className="object-cover opacity-20" unoptimized />
                    ) : (
                      <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
                    )}
                    <div className="relative h-full flex items-center justify-center">
                       <Globe className="w-48 h-48 text-primary opacity-5" />
                       
                       {/* Floating Stats Badge */}
                       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background p-8 rounded-[2.5rem] border border-primary/20 shadow-3xl text-center space-y-4">
                          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto">
                             <Globe className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                             <p className="text-xs font-black uppercase">Clients in</p>
                             <p className="text-3xl font-black tracking-tighter text-primary">10+ Countries</p>
                          </div>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">Growing together without borders.</p>
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </section>

        {/* TERMINUS NODE */}
        <div className="py-20 text-center opacity-30 select-none">
           <ShieldCheck className="w-8 h-8 text-primary mx-auto mb-6" />
           <p className="text-[10px] font-black uppercase tracking-[0.6em]">
             APN-IDENTITY-STABILIZED • GLOBAL BUSINESS OS MESH
           </p>
        </div>
      </main>
    </PublicLayoutShell>
  );
}
