'use client';

import React from 'react';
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
  Calendar,
  LayoutGrid,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';

/**
 * APN Production Showcase Mesh - ULTRA-COMPACT v9.5
 * High-density grid spacing and card information hierarchy for minimal vertical length.
 * Optimized with 1/3 image and 2/3 content distribution.
 * Dual Action Nodes: Live Preview & Full Details.
 */

const FEATURED_PROJECTS = [
  {
    id: '1',
    category: 'WEB DEVELOPMENT',
    icon: Code,
    title: 'AutoDrive Canada',
    desc: 'Modern car dealership website with high-fidelity inventory management and secure customer portals.',
    tech: ['JS', 'Node', 'SQL'],
    image: 'https://picsum.photos/seed/p1/600/400',
    color: 'bg-blue-600',
    url: 'https://autodrive.apnwebworks.ca'
  },
  {
    id: '2',
    category: 'E-COMMERCE',
    icon: ShoppingCart,
    title: 'Comfort Furniture',
    desc: 'Full-featured e-commerce store with secure payments and planetary-scale logistics synchronization.',
    tech: ['JS', 'Node', 'Stripe'],
    image: 'https://picsum.photos/seed/p2/600/400',
    color: 'bg-purple-600',
    url: 'https://comfort.apnwebworks.ca'
  },
  {
    id: '3',
    category: 'BUSINESS PORTAL',
    icon: Layout,
    title: 'APN ERP System',
    desc: 'Custom ERP solution for enterprise management, human resources, and capital orchestration.',
    tech: ['JS', 'Node', 'MongoDB'],
    image: 'https://picsum.photos/seed/p3/600/400',
    color: 'bg-green-600',
    url: 'https://erp.apnwebworks.ca'
  },
  {
    id: '4',
    category: 'LMS PLATFORM',
    icon: GraduationCap,
    title: 'SkillHub Learning',
    desc: 'Online courses and student tracking dashboard with real-time performance mesh integration.',
    tech: ['JS', 'Node', 'Firebase'],
    image: 'https://picsum.photos/seed/p4/600/400',
    color: 'bg-blue-700',
    url: 'https://skillhub.apnwebworks.ca'
  }
];

export function ProjectsShowcase() {
  return (
    <section className="py-6 relative overflow-hidden" id="projects-mesh">
      <div className="max-w-7xl mx-auto px-6 space-y-6">
        
        {/* Header Node */}
        <div className="text-center space-y-2">
           <div className="flex items-center justify-center gap-6">
              <div className="h-[1px] w-12 bg-primary/20" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">
                OUR RECENT PROJECTS
              </p>
              <div className="h-[1px] w-12 bg-primary/20" />
           </div>
           <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-foreground leading-none font-headline text-gradient">
              Featured Projects
           </h2>
        </div>

        {/* 2-Column Mesh */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
          {FEATURED_PROJECTS.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.8 }}
            >
              <GlassCard className="group p-0 overflow-hidden flex flex-col sm:flex-row h-full bg-card/60 border-border/40 shadow-xl hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-700 rounded-[2rem] min-h-[160px]">
                {/* 🖼️ Left Side: Visual Area - Ultra Compact Width */}
                <div className="relative w-full sm:w-1/3 h-40 sm:h-auto overflow-hidden bg-secondary/50 shrink-0 border-r border-border/10">
                  <Image 
                    src={project.image} 
                    alt={project.title} 
                    fill 
                    className="object-cover transition-transform duration-1000 group-hover:scale-110"
                    data-ai-hint="project mockup"
                  />
                  
                  {/* Category Badge - High Density */}
                  <div className="absolute top-2 left-2 z-20">
                    <Badge className={cn("px-2 py-0.5 rounded-lg border-none text-[6px] font-black uppercase tracking-widest text-white shadow-xl gap-1.5", project.color)}>
                      <project.icon className="w-2 h-2" />
                      {project.category}
                    </Badge>
                  </div>
                </div>

                {/* 📝 Right Side: Information Mesh */}
                <div className="w-full sm:w-2/3 p-4 md:p-5 flex flex-col justify-between">
                  <div className="space-y-1">
                    <h3 className="text-lg font-black tracking-tight text-foreground group-hover:text-primary transition-colors leading-tight font-headline">
                      {project.title}
                    </h3>
                    <p className="text-[10px] md:text-[11px] font-medium text-muted-foreground leading-relaxed line-clamp-2 opacity-90">
                      {project.desc}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 mt-auto">
                    {/* Technology Ribbon */}
                    <div className="flex flex-wrap gap-1">
                      {project.tech.map((t) => (
                        <Badge 
                          key={t} 
                          variant="secondary" 
                          className="bg-secondary/40 text-muted-foreground text-[6px] font-black uppercase tracking-widest border-border/30 px-1.5 py-0 rounded-md h-4"
                        >
                          {t}
                        </Badge>
                      ))}
                    </div>

                    {/* Dual Action Nodes */}
                    <div className="flex items-center gap-4 pt-1 border-t border-border/10">
                      <a 
                        href={project.url} 
                        target="_blank" 
                        className="flex items-center gap-1.5 text-primary text-[8px] font-black uppercase tracking-widest hover:opacity-80 transition-all group/live"
                      >
                        <ExternalLink className="w-2.5 h-2.5 group-hover/live:scale-110 transition-transform" />
                        Live Preview
                      </a>
                      <button className="flex items-center gap-1.5 text-muted-foreground hover:text-primary text-[8px] font-black uppercase tracking-widest transition-all group/details">
                        See Full Details
                        <ChevronRight className="w-2.5 h-2.5 group-hover/details:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* View All Gateway */}
        <div className="flex justify-center pt-2">
          <Link href="/portfolio">
             <button className="inline-flex items-center gap-3 px-8 py-3.5 bg-primary text-primary-foreground rounded-full text-[9px] font-black uppercase tracking-[0.3em] shadow-xl hover:scale-105 active:scale-95 transition-all group">
                <LayoutGrid className="w-3.5 h-3.5" />
                Full Portfolio
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform" />
             </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
