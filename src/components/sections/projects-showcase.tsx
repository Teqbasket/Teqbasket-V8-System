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
  LayoutGrid
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';

const FEATURED_PROJECTS = [
  {
    id: '1',
    category: 'WEB DEVELOPMENT',
    icon: Code,
    title: 'AutoDrive Canada',
    desc: 'Modern car dealership website with high-fidelity inventory management and secure customer portals.',
    tech: ['JS', 'Node', 'SQL'],
    image: 'https://picsum.photos/seed/p1/600/400',
    color: 'bg-blue-600'
  },
  {
    id: '2',
    category: 'E-COMMERCE',
    icon: ShoppingCart,
    title: 'Comfort Furniture',
    desc: 'Full-featured e-commerce store with secure payments and planetary-scale logistics synchronization.',
    tech: ['JS', 'Node', 'Stripe'],
    image: 'https://picsum.photos/seed/p2/600/400',
    color: 'bg-purple-600'
  },
  {
    id: '3',
    category: 'BUSINESS PORTAL',
    icon: Layout,
    title: 'APN ERP System',
    desc: 'Custom ERP solution for enterprise management, human resources, and capital orchestration.',
    tech: ['JS', 'Node', 'MongoDB'],
    image: 'https://picsum.photos/seed/p3/600/400',
    color: 'bg-green-600'
  },
  {
    id: '4',
    category: 'LMS PLATFORM',
    icon: GraduationCap,
    title: 'SkillHub Learning',
    desc: 'Online courses and student tracking dashboard with real-time performance mesh integration.',
    tech: ['JS', 'Node', 'Firebase'],
    image: 'https://picsum.photos/seed/p4/600/400',
    color: 'bg-blue-700'
  }
];

export function ProjectsShowcase() {
  return (
    <section className="py-24 relative overflow-hidden bg-background/50 dark:bg-black/10" id="projects-mesh">
      <div className="max-w-7xl mx-auto px-6 space-y-16">
        
        {/* Header Node */}
        <div className="text-center space-y-4">
           <div className="flex items-center justify-center gap-4">
              <div className="h-[1px] w-8 bg-primary/30" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">
                OUR RECENT PROJECTS
              </p>
              <div className="h-[1px] w-8 bg-primary/30" />
           </div>
           <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground leading-none font-headline">
              Featured Projects
           </h2>
        </div>

        {/* 2-Column, 2-Row Horizontal Mesh */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
          {FEATURED_PROJECTS.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.8 }}
            >
              <GlassCard className="group p-0 overflow-hidden flex flex-col sm:flex-row h-full bg-card/60 border-border/40 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.05)] hover:shadow-2xl hover:-translate-y-1 transition-all duration-700 rounded-[3rem] min-h-[260px]">
                {/* 🖼️ Left Side: Visual Area */}
                <div className="relative w-full sm:w-2/5 aspect-[4/3] sm:aspect-auto overflow-hidden bg-secondary/50 shrink-0 border-r border-border/10">
                  <Image 
                    src={project.image} 
                    alt={project.title} 
                    fill 
                    className="object-cover transition-transform duration-1000 group-hover:scale-105"
                    data-ai-hint="project device mockup"
                  />
                  
                  {/* Category Badge */}
                  <div className="absolute top-4 left-4 z-20">
                    <Badge className={cn("px-3 py-1.5 rounded-xl border-none text-[8px] font-black uppercase tracking-widest text-white shadow-xl gap-2", project.color)}>
                      <project.icon className="w-3 h-3" />
                      {project.category}
                    </Badge>
                  </div>
                </div>

                {/* 📝 Right Side: Information Mesh */}
                <div className="w-full sm:w-3/5 p-8 md:p-10 flex flex-col justify-between">
                  <div className="space-y-4">
                    <h3 className="text-2xl font-black tracking-tight text-foreground group-hover:text-primary transition-colors leading-tight font-headline">
                      {project.title}
                    </h3>
                    <p className="text-sm font-medium text-muted-foreground leading-relaxed line-clamp-3">
                      {project.desc}
                    </p>
                  </div>

                  {/* Technology Ribbon */}
                  <div className="flex flex-wrap gap-2 pt-6">
                    {project.tech.map((t) => (
                      <Badge 
                        key={t} 
                        variant="secondary" 
                        className="bg-secondary/50 text-muted-foreground text-[8px] font-black uppercase tracking-widest border-border/30 px-3 py-1"
                      >
                        {t}
                      </Badge>
                    ))}
                  </div>

                  <div className="pt-6">
                    <button className="flex items-center gap-2 text-primary text-[10px] font-black uppercase tracking-widest hover:gap-4 transition-all group/btn">
                      View Project Case Study
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* View All Gateway */}
        <div className="flex justify-center pt-10">
          <Link href="/dashboard">
             <button className="inline-flex items-center gap-4 px-10 py-5 bg-primary text-primary-foreground rounded-full text-[10px] font-black uppercase tracking-[0.3em] shadow-[0_20px_50px_rgba(var(--apn-navy),0.3)] hover:scale-105 active:scale-95 transition-all group">
                <LayoutGrid className="w-4 h-4" />
                View Full Portfolio
                <ArrowRight className="w-4 h-4 group-hover:translate-x-2" />
             </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
