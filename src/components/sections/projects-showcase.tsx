'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  ArrowRight, 
  ShieldCheck, 
  Loader2, 
  ExternalLink,
  Target,
  Zap,
  Globe,
  Code,
  FileText,
  BadgeCheck,
  Binary,
  LayoutGrid,
  Monitor,
  Smartphone,
  Layout,
  ShoppingCart,
  GraduationCap,
  Calendar,
  Building2,
  Database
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
    desc: 'Modern car dealership website with advanced inventory management and booking system.',
    tech: ['JS', 'Node', 'Express', 'SQL'],
    image: 'https://picsum.photos/seed/p1/600/400',
    color: 'bg-blue-600'
  },
  {
    id: '2',
    category: 'E-COMMERCE',
    icon: ShoppingCart,
    title: 'Comfort Furniture',
    desc: 'Full-featured e-commerce store with product customization, secure payments and tracking.',
    tech: ['JS', 'Node', 'Express', 'MongoDB', 'Stripe'],
    image: 'https://picsum.photos/seed/p2/600/400',
    color: 'bg-purple-600'
  },
  {
    id: '3',
    category: 'BUSINESS PORTAL',
    icon: Layout,
    title: 'APN ERP System',
    desc: 'Custom ERP solution for business management with modules for HR, Projects, Finance & Reports.',
    tech: ['JS', 'Node', 'Express', 'MongoDB', 'ChartJS'],
    image: 'https://picsum.photos/seed/p3/600/400',
    color: 'bg-green-600'
  },
  {
    id: '4',
    category: 'LMS PLATFORM',
    icon: GraduationCap,
    title: 'SkillHub Learning',
    desc: 'Learning management system with online courses, quizzes, certificates and student dashboard.',
    tech: ['JS', 'Node', 'Express', 'MongoDB'],
    image: 'https://picsum.photos/seed/p4/600/400',
    color: 'bg-blue-700'
  },
  {
    id: '5',
    category: 'CORPORATE WEBSITE',
    icon: Globe,
    title: 'BuildTech Solutions',
    desc: 'Corporate website with modern design, service showcase and lead generation system.',
    tech: ['JS', 'Node', 'Express', 'SQL'],
    image: 'https://picsum.photos/seed/p5/600/400',
    color: 'bg-blue-800'
  },
  {
    id: '6',
    category: 'EVENT MANAGEMENT',
    icon: Calendar,
    title: 'Sancy Party Rentals',
    desc: 'Event rental website with booking system, availability calendar and payment integration.',
    tech: ['JS', 'Node', 'Express', 'MongoDB', 'Stripe'],
    image: 'https://picsum.photos/seed/p6/600/400',
    color: 'bg-indigo-600'
  }
];

export function ProjectsShowcase() {
  return (
    <section className="py-24 relative overflow-hidden bg-white/50 dark:bg-black/10" id="projects-mesh">
      <div className="max-w-7xl mx-auto px-6 space-y-20">
        
        {/* Header Node */}
        <div className="text-center space-y-4">
           <div className="flex items-center justify-center gap-4">
              <div className="h-[1px] w-8 bg-blue-600/30" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-600">
                OUR RECENT PROJECTS
              </p>
              <div className="h-[1px] w-8 bg-blue-600/30" />
           </div>
           <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-[#082A52] leading-none">
              Featured Projects
           </h2>
           <p className="text-sm font-medium text-slate-500 max-w-xl mx-auto leading-relaxed">
              We take pride in delivering high-quality digital solutions across different industries.
           </p>
        </div>

        {/* 3x2 High-Fidelity Grid Mesh */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURED_PROJECTS.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.8 }}
            >
              <GlassCard className="group p-0 overflow-hidden flex flex-col h-full bg-white border-slate-100 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.05)] hover:shadow-2xl hover:-translate-y-1 transition-all duration-700 rounded-[2.5rem]">
                {/* Visual Area */}
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-50">
                  <Image 
                    src={project.image} 
                    alt={project.title} 
                    fill 
                    className="object-cover transition-transform duration-1000 group-hover:scale-105"
                    data-ai-hint="project device mockup"
                  />
                  
                  {/* Category Badge */}
                  <div className="absolute top-4 left-4 z-20">
                    <Badge className={cn("px-3 py-1.5 rounded-lg border-none text-[8px] font-black uppercase tracking-widest text-white shadow-lg gap-2", project.color)}>
                      <project.icon className="w-3 h-3" />
                      {project.category}
                    </Badge>
                  </div>
                </div>

                {/* Information Mesh */}
                <div className="p-8 space-y-6 flex-1 flex flex-col">
                  <div className="space-y-3">
                    <h3 className="text-xl font-black tracking-tight text-[#082A52] group-hover:text-blue-600 transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-[11px] font-medium text-slate-500 leading-relaxed line-clamp-3">
                      {project.desc}
                    </p>
                  </div>

                  {/* Technology Ribbon */}
                  <div className="flex flex-wrap gap-2 pt-2">
                    {project.tech.map((t) => (
                      <Badge 
                        key={t} 
                        variant="secondary" 
                        className="bg-slate-100 text-slate-600 text-[8px] font-black uppercase tracking-tighter border-none px-2.5 py-1"
                      >
                        {t}
                      </Badge>
                    ))}
                  </div>

                  <div className="pt-6 mt-auto">
                    <button className="flex items-center gap-3 px-6 py-2.5 rounded-xl border-2 border-blue-600 text-blue-600 text-[9px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all group/btn shadow-sm">
                      View Project
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-1" />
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
             <button className="inline-flex items-center gap-4 px-10 py-5 bg-[#082A52] text-white rounded-full text-[10px] font-black uppercase tracking-[0.3em] shadow-[0_20px_50px_rgba(8,42,82,0.3)] hover:scale-105 active:scale-95 transition-all group">
                <LayoutGrid className="w-4 h-4" />
                View All Projects
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1" />
             </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
