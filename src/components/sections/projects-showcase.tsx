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
  Binary
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlassSurface } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import type { Project, ManagedContentNode } from '@/types/domain';

interface ProjectsShowcaseProps {
  recentProjects: Project[];
  futureProjects: Project[];
  techStack: ManagedContentNode[];
  loading?: boolean;
}

export function ProjectsShowcase({ recentProjects, futureProjects, techStack, loading }: ProjectsShowcaseProps) {
  if (loading) {
    return (
      <section className="py-32 flex justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Synchronizing Mission Mesh...</p>
        </div>
      </section>
    );
  }

  const hasContent = recentProjects.length > 0 || futureProjects.length > 0;
  if (!hasContent) return null;

  return (
    <section className="py-32 relative overflow-hidden" id="projects-mesh">
      <div className="max-w-7xl mx-auto px-6 space-y-32">
        
        {/* RECENT PROJECTS MESH */}
        {recentProjects.length > 0 && (
          <div className="space-y-16">
            <div className="flex flex-col md:flex-row items-end justify-between gap-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.3em]">
                   <BadgeCheck className="w-3 h-3" /> Stabilized Missions
                </div>
                <h2 className="text-5xl md:text-6xl font-black tracking-tighter leading-none">Recent Deployments</h2>
              </div>
              <p className="text-muted-foreground font-medium max-w-md text-lg leading-relaxed">
                Elite production nodes recently established within the global enterprise ecosystem.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {recentProjects.map((project) => (
                <ProjectCard key={project.id} project={project} techStack={techStack} type="RECENT" />
              ))}
            </div>
          </div>
        )}

        {/* FUTURE PROJECTS MESH */}
        {futureProjects.length > 0 && (
          <div className="space-y-16">
            <div className="flex flex-col md:flex-row items-end justify-between gap-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/5 border border-accent/10 text-[9px] font-black text-accent uppercase tracking-[0.3em]">
                   <Target className="w-3 h-3" /> Upcoming Pipeline
                </div>
                <h2 className="text-5xl md:text-6xl font-black tracking-tighter leading-none">In Technical Discovery</h2>
              </div>
              <p className="text-muted-foreground font-medium max-w-md text-lg leading-relaxed">
                Future infrastructure nodes currently propagating through our initiation and development cycles.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {futureProjects.map((project) => (
                <ProjectCard key={project.id} project={project} techStack={techStack} type="FUTURE" />
              ))}
            </div>
          </div>
        )}

      </div>
    </section>
  );
}

function ProjectCard({ project, techStack, type }: { project: Project, techStack: ManagedContentNode[], type: 'RECENT' | 'FUTURE' }) {
  const meta = project.showcaseMetadata;
  const isRecent = type === 'RECENT';
  
  // Handshake: Resolve appropriate action link
  const actionLink = meta?.linkType === 'PRODUCTION_URL' 
    ? project.productionUrl 
    : meta?.linkType === 'COMPLETION_REPORT' 
      ? `/dashboard/projects/${project.id}/report` 
      : meta?.portfolioLink || '#';

  // Tech Stack Resolvers
  const projectTech = React.useMemo(() => {
    if (!meta?.technologies) return [];
    return meta.technologies.map(id => techStack.find(t => t.id === id || t.title === id)).filter(Boolean) as ManagedContentNode[];
  }, [meta?.technologies, techStack]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
    >
      <GlassCard className={cn(
        "group p-0 overflow-hidden flex flex-col h-full border-primary/5 hover:border-primary/20 transition-all duration-700",
        isRecent ? "rounded-[3rem]" : "rounded-[2rem]"
      )}>
        {/* Visual Node */}
        <div className={cn(
          "relative overflow-hidden bg-secondary/10",
          isRecent ? "aspect-video" : "aspect-[16/10]"
        )}>
          {project.image ? (
            <Image 
              src={project.image} 
              alt={project.title} 
              fill 
              className="object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 group-hover:scale-105"
              data-ai-hint="project showcase visual"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center opacity-10">
              <Briefcase className="w-24 h-24" />
            </div>
          )}
          
          {/* Status Overlay */}
          <div className="absolute top-6 left-6 flex gap-2">
            <Badge variant="outline" className="bg-background/80 backdrop-blur-md border-primary/20 text-primary font-black uppercase text-[8px] py-1 px-3">
              {isRecent ? 'STABILIZED' : 'IN-PROGRESS'}
            </Badge>
            {project.status === 'PUBLISHED' && (
              <div className="p-1.5 bg-green-500 rounded-full shadow-lg shadow-green-500/40">
                <CheckCircle2 className="w-3 h-3 text-white" />
              </div>
            )}
          </div>

          {/* Technology Ribbon: Now using library logos */}
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background/90 to-transparent flex flex-wrap gap-2 translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
            {projectTech.slice(0, 5).map((tech) => (
              <Badge 
                key={tech.id} 
                variant="secondary" 
                className="bg-white/10 backdrop-blur-md text-[8px] font-bold text-white border-white/10 uppercase gap-1.5 py-1 transition-all hover:bg-white/20"
              >
                {tech.image ? (
                  <div className="relative w-3 h-3">
                    <Image src={tech.image} alt="" fill className="object-contain" />
                  </div>
                ) : <Binary className="w-2 h-2" />}
                {tech.title}
              </Badge>
            ))}
          </div>
        </div>

        {/* Narrative Node */}
        <div className="p-8 md:p-10 space-y-6 flex-1 flex flex-col">
          <div className="space-y-2">
            <h3 className={cn(
              "font-black tracking-tighter leading-tight group-hover:text-primary transition-colors",
              isRecent ? "text-3xl" : "text-2xl"
            )}>
              {project.title}
            </h3>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60">
              {meta?.publicDisplayName || 'Confidential Entity'}
            </p>
          </div>

          <p className="text-sm font-medium text-muted-foreground leading-relaxed line-clamp-3 flex-1">
            {meta?.tagline || project.description}
          </p>

          <div className="pt-8 border-t border-border/10 flex items-center justify-between">
            <Link 
              href={actionLink || '#'} 
              target={meta?.linkType === 'PRODUCTION_URL' ? '_blank' : '_self'}
              className="text-[10px] font-black uppercase tracking-[0.2em] text-primary group-hover:gap-4 transition-all flex items-center gap-2"
            >
              {isRecent ? 'Examine Production' : 'Discovery Progress'}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <ShieldCheck className={cn("w-5 h-5 transition-all duration-500", isRecent ? "text-primary opacity-100" : "text-primary/10")} />
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}
