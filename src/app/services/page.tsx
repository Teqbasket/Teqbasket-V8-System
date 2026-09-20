'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  Zap, 
  Loader2, 
  ShieldCheck,
  ArrowRight,
  Globe,
  Smartphone,
  BarChart3,
  Monitor,
  LayoutGrid,
  Cloud,
  ShoppingCart,
  Palette,
  Search,
  RefreshCcw,
  Megaphone,
  Cpu,
  Layers,
  MessageSquare,
  FileText,
  Target,
  Settings2,
  Users,
  ChevronRight,
  Headset,
  Box,
  MonitorCheck,
  ArrowUpRight,
  Send
} from 'lucide-react';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import images from '@/app/lib/placeholder-images.json';
import { cn } from '@/lib/utils';

/**
 * APN Services Hub - RECONSTRUCTED v2.0
 * 
 * Clinical public viewport exactly mirroring the provided high-fidelity design.
 * Features: High-density hero, tactical sidebar, and 3-column service grid.
 */

const SERVICE_SIDEBAR = [
  { label: 'All Services', icon: LayoutGrid, active: true },
  { label: 'Web & Apps', icon: Globe },
  { label: 'E-Commerce', icon: ShoppingCart },
  { label: 'ERP Systems', icon: Cpu },
  { label: 'CRM Solutions', icon: Users },
  { label: 'CMS & Portals', icon: FileText },
  { label: 'AI & Automation', icon: Zap },
  { label: 'Digital Marketing', icon: Megaphone },
  { label: 'Design & Branding', icon: Palette },
  { label: 'Custom Solutions', icon: Settings2 },
  { label: 'Support & Maintenance', icon: Headset },
];

const SERVICE_NODES = [
  {
    category: 'WEBSITE DEVELOPMENT',
    title: 'Web Development',
    desc: 'Modern, responsive websites that convert visitors into customers.',
    price: '499',
    img: images['service-web-dev'].url,
    href: '/services/web-development'
  },
  {
    category: 'E-COMMERCE',
    title: 'E-Commerce Solutions',
    desc: 'Powerful online stores with secure payments and inventory management.',
    price: '1,499',
    img: images['service-ecommerce'].url,
    href: '/services/e-commerce'
  },
  {
    category: 'ERP SYSTEMS',
    title: 'ERP Solutions',
    desc: 'All-in-one business management systems tailored to your operations.',
    price: '4,999',
    img: images['service-erp'].url,
    href: '/services/erp-systems'
  },
  {
    category: 'CRM SOLUTIONS',
    title: 'CRM Systems',
    desc: 'Manage leads, sales and customer relationships in one place.',
    price: '1,999',
    img: images['service-crm'].url,
    href: '/services/crm-solutions'
  },
  {
    category: 'CMS & PORTALS',
    title: 'CMS & Web Portals',
    desc: 'Easy content management for your team and clients.',
    price: '1,499',
    img: images['service-cms'].url,
    href: '/services/cms-portals'
  },
  {
    category: 'AI & AUTOMATION',
    title: 'AI Solutions',
    desc: 'Integrate AI, chatbots and automation to save time and grow faster.',
    price: '2,499',
    img: images['service-ai'].url,
    href: '/services/ai-automation'
  },
  {
    category: 'DIGITAL MARKETING',
    title: 'Social Media Marketing',
    desc: 'Grow your brand with data-driven marketing strategies.',
    price: '999 / month',
    img: images['service-marketing'].url,
    href: '/services/digital-marketing'
  },
  {
    category: 'MOBILE APPS',
    title: 'Mobile App Development',
    desc: 'Custom iOS and Android apps for your business needs.',
    price: '4,999',
    img: images['service-mobile'].url,
    href: '/services/mobile-apps'
  },
  {
    category: 'CUSTOM SOLUTIONS',
    title: 'Custom Development',
    desc: 'Unique solutions tailored to your specific requirements.',
    price: 'Custom Quote',
    img: images['service-custom'].url,
    href: '/services/custom-solutions'
  }
];

export default function ServicesPage() {
  return (
    <PublicLayoutShell>
      <main className="flex flex-col bg-background">
        
        {/* PHASE 1: HIGH-FIDELITY HERO */}
        <section className="relative h-[480px] md:h-[550px] flex items-center overflow-hidden">
          <div className="absolute inset-0">
            <Image 
              src={images['services-hero'].url} 
              alt="" 
              fill 
              className="object-cover brightness-[0.35]"
              priority
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent" />
          </div>
          
          <div className="max-w-7xl mx-auto w-full px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-20">
            <div className="lg:col-span-7 space-y-6 animate-fade-in-up">
              <p className="text-apn-cyan text-[10px] font-black uppercase tracking-[0.4em]">OUR SERVICES</p>
              <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-[0.95] font-headline text-foreground">
                Digital Solutions <br /> 
                for a <span className="text-gradient">Smarter Tomorrow</span>
              </h1>
              <p className="text-sm md:text-base text-muted-foreground font-medium max-xl leading-relaxed tracking-tight opacity-90">
                From idea to execution, we deliver innovative solutions that help your business grow, automate and succeed.
              </p>

              {/* HERO STATS GRID */}
              <div className="grid grid-cols-3 gap-8 pt-6 border-t border-border/10 max-w-2xl">
                 <div className="flex items-center gap-3 group">
                    <div className="w-10 h-10 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center shrink-0">
                       <Box className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                       <p className="text-lg font-black leading-none">10+</p>
                       <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest mt-1">Categories</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-3 group">
                    <div className="w-10 h-10 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center shrink-0">
                       <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                       <p className="text-lg font-black leading-none">500+</p>
                       <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest mt-1">Happy Clients</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-3 group">
                    <div className="w-10 h-10 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center shrink-0">
                       <ShieldCheck className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                       <p className="text-lg font-black leading-none">98%</p>
                       <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest mt-1">Satisfaction</p>
                    </div>
                 </div>
              </div>
            </div>

            <div className="lg:col-span-5 relative hidden lg:flex flex-col items-center justify-center">
               <div className="relative transform rotate-[-12deg] mb-20 ml-20">
                  <p className="font-headline italic text-4xl text-white/40 leading-none whitespace-nowrap" style={{ fontFamily: "'Brush Script MT', cursive" }}>
                    Your Growth Partner
                  </p>
               </div>
               <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col items-end gap-2 text-[10px] font-black uppercase tracking-[0.6em] text-foreground/20 select-none">
                  <p>IDEAS</p><p>TECHNOLOGY</p><p>PEOPLE</p><p>IMPACT</p>
               </div>
            </div>
          </div>
        </section>

        {/* PHASE 2: MAIN CONTENT MESH */}
        <section className="py-12 px-6">
           <div className="max-w-7xl mx-auto space-y-12">
              
              {/* SECTION HEADER */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                 <div className="space-y-2">
                    <p className="text-primary text-[10px] font-black uppercase tracking-[0.4em]">WHAT WE OFFER</p>
                    <h2 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none">Our Services</h2>
                 </div>
                 <div className="flex flex-col sm:flex-row items-center gap-10">
                    <p className="text-sm font-medium text-muted-foreground max-w-xs leading-snug">
                       A complete range of digital services to transform your ideas into powerful solutions.
                    </p>
                    <Link href="/bookings/new">
                       <button className="px-10 h-14 bg-gradient-to-r from-apn-navy to-apn-cyan text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full flex items-center justify-center gap-4 shadow-xl hover:-translate-y-1 transition-all group">
                          Discuss Your Project <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                       </button>
                    </Link>
                    <div className="hidden xl:block text-right">
                       <p className="text-[10px] font-black uppercase text-muted-foreground opacity-40 leading-tight">
                          Trusted by businesses <br /> across Canada and worldwide.
                       </p>
                    </div>
                 </div>
              </div>

              {/* MESH BODY: SIDEBAR + GRID */}
              <div className="flex flex-col lg:flex-row gap-10">
                 
                 {/* 🏷️ TACTICAL SIDEBAR */}
                 <aside className="w-full lg:w-72 space-y-8 shrink-0">
                    <Card className="p-3 border-border/40 bg-secondary/5 rounded-[2rem] shadow-xl overflow-hidden">
                       <div className="space-y-1">
                          {SERVICE_SIDEBAR.map((item) => (
                            <button 
                              key={item.label} 
                              className={cn(
                                "w-full flex items-center gap-4 px-4 py-3 rounded-xl text-left transition-all duration-300 group",
                                item.active ? "bg-primary text-primary-foreground shadow-lg" : "hover:bg-primary/10 text-muted-foreground"
                              )}
                            >
                               <item.icon className={cn("w-4 h-4", item.active ? "text-white" : "text-primary group-hover:scale-110 transition-transform")} />
                               <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                            </button>
                          ))}
                       </div>
                    </Card>

                    <Card className="p-8 border-none bg-primary/5 rounded-[2.5rem] border border-primary/10 space-y-6 text-center shadow-inner relative overflow-hidden">
                       <div className="absolute top-0 right-0 p-4 opacity-5 rotate-12"><MessageSquare className="w-16 h-16" /></div>
                       <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-2">
                          <MessageSquare className="w-6 h-6 text-primary" />
                       </div>
                       <div className="space-y-2 relative z-10">
                          <h4 className="text-sm font-black uppercase tracking-tight">Need Help?</h4>
                          <p className="text-[11px] font-medium text-muted-foreground leading-relaxed">Talk to our experts to find the right solution.</p>
                       </div>
                       <Link href="/contact" className="block relative z-10">
                          <button className="w-full h-11 bg-primary text-white rounded-xl font-black uppercase text-[9px] tracking-widest gap-2 flex items-center justify-center shadow-lg hover:bg-apn-cyan transition-all group">
                             Get Free Consultation <ArrowRight className="w-3 h-3 group-hover:translate-x-1" />
                          </button>
                       </Link>
                    </Card>
                 </aside>

                 {/* 📦 SERVICE GRID */}
                 <div className="flex-1 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
                    {SERVICE_NODES.map((node, idx) => (
                      <motion.div
                        key={node.title}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05, duration: 0.6 }}
                        viewport={{ once: true }}
                      >
                         <Card className="group p-0 overflow-hidden flex flex-col h-full bg-card/60 border-border/40 shadow-xl hover:shadow-primary/5 hover:-translate-y-2 transition-all duration-700 rounded-[2.5rem]">
                            <div className="relative aspect-[16/10] w-full overflow-hidden bg-secondary/50">
                               <Image src={node.img} alt="" fill className="object-cover transition-transform duration-1000 group-hover:scale-110" unoptimized />
                               <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                            </div>
                            <div className="p-8 space-y-6 flex-1 flex flex-col">
                               <div className="space-y-2">
                                  <p className="text-primary text-[8px] font-black uppercase tracking-[0.2em]">{node.category}</p>
                                  <h3 className="text-xl font-black tracking-tight leading-tight uppercase font-headline">{node.title}</h3>
                                  <p className="text-[11px] font-medium text-muted-foreground leading-relaxed line-clamp-2">{node.desc}</p>
                               </div>
                               <div className="pt-6 mt-auto border-t border-border/10 flex items-center justify-between">
                                  <div>
                                     <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest mb-1 opacity-60">STARTING AT</p>
                                     <p className="text-lg font-black leading-none">${node.price}</p>
                                  </div>
                                  <Link href={node.href} className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2 hover:gap-3 transition-all">
                                     Learn More <ChevronRight className="w-3.5 h-3.5" />
                                  </Link>
                               </div>
                            </div>
                         </Card>
                      </motion.div>
                    ))}
                 </div>
              </div>
           </div>
        </section>

        {/* TERMINUS NODE */}
        <div className="py-12 text-center opacity-30 select-none border-t border-border/20">
           <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
           <p className="text-[9px] font-black uppercase tracking-[0.6em]">
             APN-SERVICES-STABILIZED • GLOBAL DELIVERY MESH
           </p>
        </div>
      </main>
    </PublicLayoutShell>
  );
}
