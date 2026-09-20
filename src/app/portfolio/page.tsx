'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  ArrowRight, 
  Code, 
  ShoppingCart, 
  Layout, 
  GraduationCap, 
  Globe, 
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  ArrowUpRight,
  Loader2,
  ShieldCheck,
  Zap,
  Target,
  LayoutGrid,
  FileText,
  Users,
  Star,
  Monitor,
  Smartphone,
  Search,
  List,
  CheckCircle2,
  Cpu,
  MousePointer2,
  TrendingUp,
  MessageSquare,
  Quote
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import type { Project } from '@/types/domain';
import images from '@/app/lib/placeholder-images.json';

/**
 * APN Portfolio Registry - HIGH FIDELITY RECONSTRUCTION v12.1
 * 
 * Clinical viewport synchronized with the provided design reference.
 * Features: High-density layout, specific project nodes, metrics case study, 
 * and partner reputation mesh.
 */

const STATS = [
  { label: 'Projects Completed', value: '100+', icon: Briefcase, color: 'text-blue-600' },
  { label: 'Happy Clients', value: '50+', icon: Users, color: 'text-primary' },
  { label: 'Industries Served', value: '15+', icon: Star, color: 'text-green-500' },
  { label: 'Client Satisfaction', value: '98%', icon: Globe, color: 'text-apn-cyan' },
];

const CATEGORIES = [
  'All Projects', 'Websites', 'E-Commerce', 'ERP Systems', 'CRM', 'Mobile Apps', 'AI & Automation', 'Custom Systems'
];

const PROJECT_NODES = [
  {
    id: 'mg-jewels',
    category: 'E-Commerce',
    title: 'MG Jewels',
    desc: 'Modern e-commerce store with secure payments and inventory management.',
    image: images['service-ecommerce'].url,
    tech: ['shopping-bag', 'box', 'credit-card', 'zap'],
    isLive: true
  },
  {
    id: 'veltax',
    category: 'Business Website',
    title: 'Veltax Tax Services',
    desc: 'Professional website with lead generation and appointment booking.',
    image: images['service-web-dev'].url,
    tech: ['globe', 'calendar', 'mail', 'shield'],
    isLive: true
  },
  {
    id: 'apn-os',
    category: 'ERP System',
    title: 'APN Business OS',
    desc: 'All-in-one business management system with CRM, projects, finance, HR and more.',
    image: images['dashboard-preview'].url,
    tech: ['layers', 'database', 'cpu', 'lock'],
    isLive: true
  },
  {
    id: 'property-listings',
    category: 'Real Estate',
    title: 'Property Listings Platform',
    desc: 'Custom real estate portal with advanced search and agent management.',
    image: images['service-custom'].url,
    tech: ['home', 'search', 'map-pin', 'users'],
    isLive: true
  },
  {
    id: 'clinic-mgmt',
    category: 'Healthcare',
    title: 'Clinic Management System',
    desc: 'Appointment booking, patient records and payment integration.',
    image: images['service-erp'].url,
    tech: ['stethoscope', 'heart-pulse', 'clipboard', 'wallet'],
    isLive: true
  },
  {
    id: 'lms-platform',
    category: 'Education',
    title: 'Learning Management System',
    desc: 'Interactive online learning platform with courses and certifications.',
    image: images['service-ai'].url,
    tech: ['graduation-cap', 'book-open', 'award', 'video'],
    isLive: true
  },
  {
    id: 'hotel-booking',
    category: 'Hospitality',
    title: 'Hotel Booking Platform',
    desc: 'Online booking system with room management and secure payment gateway.',
    image: images['service-mobile'].url,
    tech: ['bed', 'utensils', 'wifi', 'credit-card'],
    isLive: true
  },
  {
    id: 'ai-chatbot',
    category: 'AI Solution',
    title: 'AI Chatbot Integration',
    desc: 'Custom AI chatbot integrated into business websites and support systems.',
    image: images['service-ai'].url,
    tech: ['bot', 'message-square', 'zap', 'brain'],
    isLive: true
  }
];

export default function PortfolioPage() {
  const { data: dbProjects, loading } = useQueryMesh<Project>(
    'projects',
    [where('status', '==', 'PUBLISHED'), orderBy('updatedAt', 'desc')]
  );

  return (
    <PublicLayoutShell>
      <main className="flex flex-col bg-background">
        
        {/* PHASE 1: HIGH-FIDELITY HERO */}
        <section className="relative pt-32 pb-12 overflow-hidden bg-[#051426] dark:bg-black">
          <div className="absolute inset-0 -z-10 opacity-30">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/20 to-transparent" />
          </div>
          
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-8 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10 text-[9px] font-black text-apn-lime uppercase tracking-[0.4em]">
                 OUR PORTFOLIO
              </div>
              <div className="space-y-4">
                 <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white uppercase leading-[0.95]">
                   Finished Projects.<br/><span className="text-apn-cyan">Real Impact.</span>
                 </h1>
                 <p className="text-lg text-white/60 font-medium max-xl leading-relaxed">
                   A gallery of successful projects and digital solutions built for our partners across various industries.
                 </p>
              </div>
              <div className="flex flex-wrap gap-4">
                 <Link href="/bookings/new">
                   <button className="px-8 h-14 bg-gradient-to-r from-apn-navy to-apn-cyan text-white text-[11px] font-black uppercase tracking-[0.25em] rounded-full flex items-center gap-3 shadow-2xl hover:-translate-y-1 transition-all">
                      Start Your Project <ArrowRight className="w-4 h-4" />
                   </button>
                 </Link>
                 <Link href="/pricing">
                   <GlassButton className="px-8 h-14 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-full border-white/20 gap-3">
                      <Star className="w-4 h-4" /> Get a Custom Quote
                   </GlassButton>
                 </Link>
              </div>
            </div>

            <div className="lg:col-span-5 relative hidden lg:flex flex-col items-end">
               {/* Handwritten Script Node */}
               <div className="absolute -left-20 top-1/2 -translate-y-1/2 transform -rotate-12 z-20">
                  <p className="font-headline italic text-4xl text-white/30 whitespace-nowrap" style={{ fontFamily: "'Brush Script MT', cursive" }}>
                    From Concept to Reality
                  </p>
               </div>
               {/* Multi-Device Mockup */}
               <div className="relative w-full aspect-[4/3] bg-gray-900 rounded-[2rem] border-4 border-gray-800 shadow-3xl overflow-hidden group">
                  <Image src={images['dashboard-preview'].url} alt="" fill className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-1000" unoptimized />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center gap-2">
                     <p className="text-xl font-headline italic text-white/90">Your Success</p>
                     <p className="text-2xl font-black text-white uppercase tracking-tighter border-t border-white/20 pt-2">Our Priority</p>
                  </div>
               </div>
               {/* Vertical Ribbon */}
               <div className="absolute -right-8 top-1/2 -translate-y-1/2 flex flex-col items-end gap-1.5 text-[8px] font-black uppercase tracking-[0.4em] text-white/10 select-none">
                  <p>WEBSITES</p><p>APPS</p><p>ERP-SYSTEMS</p><p>CRM SOLUTIONS</p><p>AI AUTOMATION</p><p>& MORE</p>
               </div>
            </div>
          </div>
        </section>

        {/* PHASE 2: TACTICAL STATS BAR */}
        <section className="bg-background py-8 border-b border-border/40 relative z-20">
           <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-8">
              {STATS.map((stat, i) => (
                <div key={i} className="flex items-center gap-4 group justify-center lg:justify-start">
                   <div className="w-12 h-12 rounded-2xl bg-secondary/5 border border-border/50 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                      <stat.icon className={cn("w-6 h-6", stat.color)} />
                   </div>
                   <div className="space-y-0.5">
                      <p className="text-2xl font-black tracking-tighter leading-none">{stat.value}</p>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">{stat.label}</p>
                   </div>
                </div>
              ))}
           </div>
        </section>

        {/* PHASE 3: FILTER MESH */}
        <section className="py-8 bg-secondary/5 border-b border-border/30 sticky top-20 z-40 backdrop-blur-md">
           <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-center justify-between gap-6">
              <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                 {CATEGORIES.map(cat => (
                    <button 
                      key={cat}
                      className={cn(
                        "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                        cat === 'All Projects' ? "bg-primary text-white shadow-xl" : "bg-white/50 dark:bg-white/5 border border-border/40 text-muted-foreground hover:bg-secondary/50"
                      )}
                    >
                      {cat}
                    </button>
                 ))}
              </div>
              <div className="flex items-center gap-4 w-full lg:w-auto">
                 <div className="relative flex-1 lg:w-64">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/60" />
                    <Input placeholder="Search projects..." className="pl-10 h-11 rounded-xl bg-background border-border/50 text-[11px] font-bold" />
                 </div>
                 <div className="flex bg-background/50 p-1 rounded-xl border border-border/50">
                    <button className="p-2 rounded-lg bg-primary text-white shadow-lg"><LayoutGrid className="w-4 h-4" /></button>
                    <button className="p-2 rounded-lg text-muted-foreground hover:bg-secondary/50"><List className="w-4 h-4" /></button>
                 </div>
              </div>
           </div>
        </section>

        {/* PHASE 4: HIGH-DENSITY PROJECT GRID */}
        <section className="py-12 px-6">
           <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
              {PROJECT_NODES.map((node, idx) => (
                <motion.div
                  key={node.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05, duration: 0.6 }}
                >
                  <GlassCard className="p-0 overflow-hidden flex flex-col sm:flex-row h-full border-border/40 hover:border-primary/40 hover:-translate-y-1.5 transition-all duration-700 rounded-[2.5rem] bg-card/60 shadow-xl group min-h-[220px]">
                     {/* 🖼️ Visual Mesh (1/3 Width) */}
                     <div className="relative w-full sm:w-[40%] h-48 sm:h-auto bg-secondary/50 overflow-hidden shrink-0 border-r border-border/10">
                        <Image src={node.image} alt={node.title} fill className="object-cover transition-transform duration-1000 group-hover:scale-110" unoptimized />
                        <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" />
                     </div>

                     {/* 📝 Content Mesh (2/3 Width) */}
                     <div className="p-8 flex-1 flex flex-col justify-between">
                        <div className="space-y-3">
                           <div className="flex justify-between items-start">
                              <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-[8px] font-black uppercase px-3 h-6">{node.category}</Badge>
                              {node.isLive && (
                                <div className="flex items-center gap-2 px-2.5 py-1 bg-green-500/10 rounded-full border border-green-500/20">
                                   <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                   <span className="text-[8px] font-black text-green-600 uppercase tracking-widest">Live</span>
                                </div>
                              )}
                           </div>
                           <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight group-hover:text-primary transition-colors leading-none">{node.title}</h3>
                           <p className="text-[11px] font-medium text-muted-foreground leading-relaxed line-clamp-2">{node.desc}</p>
                        </div>

                        <div className="pt-6 mt-6 border-t border-border/10 flex items-center justify-between">
                           <div className="flex items-center gap-2">
                              {node.tech.map((icon, i) => (
                                <div key={i} className="w-7 h-7 rounded-lg bg-secondary/30 flex items-center justify-center border border-border/50 group-hover:border-primary/20 shadow-sm transition-all">
                                   <Zap className="w-3.5 h-3.5 text-primary opacity-60" />
                                </div>
                              ))}
                           </div>
                           <div className="flex gap-2">
                              <Button variant="ghost" size="sm" className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest hover:bg-primary hover:text-white transition-all">
                                 Live View <ArrowUpRight className="w-3.5 h-3.5" />
                              </Button>
                              <Button variant="outline" size="sm" className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest border-border/50 group-hover:border-primary/30">
                                 Details <ChevronRight className="w-3.5 h-3.5" />
                              </Button>
                           </div>
                        </div>
                     </div>
                  </GlassCard>
                </motion.div>
              ))}
           </div>
        </section>

        {/* PHASE 5: STRATEGIC CASE STUDY */}
        <section className="py-12 px-6">
           <div className="max-w-7xl mx-auto">
              <Card className="bg-[#051426] border-none rounded-[3rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)] relative">
                 {/* Atmospheric Glow */}
                 <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-apn-cyan/20 to-transparent pointer-events-none" />
                 
                 <div className="grid grid-cols-1 lg:grid-cols-2 items-center relative z-10">
                    <div className="p-10 md:p-16 lg:p-20 space-y-10">
                       <div className="space-y-4">
                          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-apn-lime">FEATURED CASE STUDY</p>
                          <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase leading-none">
                            From Local Store to <br/><span className="text-gradient">Global Brand</span>
                          </h2>
                          <p className="text-white/60 font-medium text-lg leading-relaxed max-w-lg">
                            See how we transformed MG Jewels with a modern e-commerce platform, increasing sales and customer engagement worldwide.
                          </p>
                       </div>

                       <div className="grid grid-cols-3 gap-8 pt-6 border-t border-white/10">
                          <div>
                             <p className="text-3xl font-black text-apn-lime tracking-tighter">+280%</p>
                             <p className="text-[9px] font-black uppercase text-white/40 tracking-widest mt-1">Increased Online Sales</p>
                          </div>
                          <div>
                             <p className="text-3xl font-black text-apn-cyan tracking-tighter">3.5x</p>
                             <p className="text-[9px] font-black uppercase text-white/40 tracking-widest mt-1">More Website Traffic</p>
                          </div>
                          <div>
                             <p className="text-3xl font-black text-white tracking-tighter">60%</p>
                             <p className="text-[9px] font-black uppercase text-white/40 tracking-widest mt-1">Higher Retention</p>
                          </div>
                       </div>

                       <div className="flex flex-col sm:flex-row items-center gap-6">
                          <button className="w-full sm:w-auto px-10 h-14 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-full flex items-center justify-center gap-3 hover:bg-apn-lime transition-all duration-500 shadow-2xl">
                             View Case Study <ArrowRight className="w-4 h-4" />
                          </button>
                          
                          <div className="flex items-center gap-4 group cursor-pointer">
                             <Avatar className="h-12 w-12 border-2 border-white/20">
                                <AvatarImage src="https://picsum.photos/seed/person/200/200" className="object-cover" />
                                <AvatarFallback className="bg-white/10 text-white font-black text-sm">N</AvatarFallback>
                             </Avatar>
                             <div className="text-left">
                                <p className="text-[10px] font-black text-white uppercase tracking-widest">Neeraj G.</p>
                                <p className="text-[8px] font-bold text-white/40 uppercase">Founder, MG Jewels</p>
                             </div>
                          </div>
                       </div>
                    </div>

                    <div className="relative h-full min-h-[400px] overflow-hidden hidden lg:block">
                       <Image src={images['partner-ganesha'].url} alt="" fill className="object-cover opacity-80" unoptimized />
                       <div className="absolute inset-0 bg-gradient-to-r from-[#051426] via-transparent to-transparent" />
                       
                       {/* High-Fidelity Testimonial Overlay */}
                       <div className="absolute bottom-12 right-12 p-8 glass-card border-white/20 rounded-[2.5rem] max-w-sm backdrop-blur-3xl">
                          <Quote className="w-10 h-10 text-apn-lime mb-4 opacity-50" />
                          <p className="text-white font-bold italic leading-relaxed text-sm">
                            "Professional, creative and always supportive! The technical mesh established by APN WebWorks changed our business trajectory."
                          </p>
                          <div className="flex gap-1 mt-6">
                             {[1, 2, 3, 4, 5].map(s => <Star key={s} className="w-3 h-3 text-yellow-400 fill-yellow-400" />)}
                          </div>
                       </div>
                    </div>
                 </div>
              </Card>
           </div>
        </section>

        {/* PHASE 6: PARTNER REPUTATION MESH */}
        <section className="py-16 bg-background">
           <div className="max-w-7xl mx-auto px-6 space-y-12">
              <div className="text-center space-y-2">
                 <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-60">Trusted by Innovative Businesses</p>
                 <div className="h-[1px] w-24 bg-primary/20 mx-auto mt-4" />
              </div>

              <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-40 grayscale group hover:grayscale-0 hover:opacity-100 transition-all duration-1000">
                 {['mg-jewels', 'veltax', 'dear-revel', 'prb', 'kiro', 'nutri-trade'].map(p => (
                   <div key={p} className="relative w-32 h-12">
                      <Image src={images['partner-maddela'].url} alt="" fill className="object-contain" unoptimized />
                   </div>
                 ))}
              </div>

              <div className="flex justify-center gap-2 pt-10">
                 <button className="w-8 h-8 rounded-full border border-border/50 flex items-center justify-center hover:bg-primary hover:text-white transition-all"><ChevronLeft className="w-4 h-4" /></button>
                 <button className="w-8 h-8 rounded-full border border-border/50 flex items-center justify-center hover:bg-primary hover:text-white transition-all"><ChevronRight className="w-4 h-4" /></button>
              </div>
           </div>
        </section>

        {/* TERMINUS NODE */}
        <div className="py-12 text-center opacity-30 select-none border-t border-border/20">
           <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
           <p className="text-[10px] font-black uppercase tracking-[0.6em]">
             APN-PORTFOLIO-STABILIZED • GLOBAL DELIVERY MESH
           </p>
        </div>
      </main>
    </PublicLayoutShell>
  );
}
