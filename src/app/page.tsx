'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Shield, 
  Globe, 
  Zap, 
  ArrowRight, 
  Layout, 
  PieChart, 
  Users,
  Smartphone,
  Code,
  Loader2,
  ExternalLink,
  Binary,
  Database,
  Cloud,
  Layers,
  Wrench,
  Cpu,
  Target,
  Briefcase,
  ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { orderBy, where } from 'firebase/firestore';
import { GlassCard, GlassButton, GlassSurface } from '@/components/shared/glass';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { HeroSection } from '@/components/sections/hero';
import { FoundersSection } from '@/components/sections/founders';
import { SystemsShowcase } from '@/components/sections/systems-showcase';
import { IndustriesShowcase } from '@/components/sections/industries-showcase';
import { RequirementsShowcase } from '@/components/sections/requirements-showcase';
import { PricingShowcase } from '@/components/sections/pricing-showcase';
import { AssistantOrbit } from '@/components/sections/assistant-orbit';
import { ProjectsShowcase } from '@/components/sections/projects-showcase';
import { ReadyToInnovate } from '@/components/sections/ready-to-innovate';
import type { Project, ManagedContentNode } from '@/types/domain';

/**
 * APN WebWorks - Home Page Origin Node
 * 
 * Orchestrates a real-time discovery mesh. Public content is forensicially 
 * synchronized with the Admin CMS registry via persistent Firestore listeners.
 */
export default function Home() {
  // 1. Real-time Systems Mesh
  const { data: systems, loading: loadingSystems } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'SYSTEM'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 2. Real-time Industries Mesh
  const { data: industries, loading: loadingIndustries } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'INDUSTRY'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 3. Real-time Services Mesh
  const { data: services, loading: loadingServices } = useQueryMesh<any>(
    'services',
    [orderBy('displayOrder', 'asc')]
  );

  // 4. Real-time Onboarding Mesh
  const { data: requirements, loading: loadingRequirements } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'REQUIREMENT'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 5. Real-time Project Showcase Mesh
  const { data: allProjects, loading: loadingProjects } = useQueryMesh<Project>(
    'projects',
    [where('isDeleted', '==', false)]
  );

  // 6. Technology Stack Mesh
  const { data: techStack } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'TECHNOLOGY'),
      where('status', '==', 'published'),
      where('isPublic', '==', true),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 7. Leadership Mesh
  const { data: leadership, loading: loadingLeadership } = useQueryMesh<any>(
    'staff_members',
    [
      where('category', '==', 'leadership'),
      where('isPublic', '==', true),
      where('status', '==', 'active'),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 8. Dynamic Pricing Mesh
  const { data: packages, loading: loadingPackages } = useQueryMesh<any>(
    'packages',
    [
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 9. Real-time Configuration Handshakes
  const { data: heroData } = useDocMesh<any>('managed_content', 'hero-configuration');
  const { data: assistantData } = useDocMesh<any>('managed_content', 'assistant-configuration');

  const eligibleProjects = useMemo(() => {
    const enabled = allProjects.filter(p => p.showcaseMetadata?.isEnabled && p.showcaseMetadata?.isApproved);
    
    return {
      recent: enabled.filter(p => ['COMPLETED', 'PUBLISHED', 'MAINTENANCE', 'DOCUMENTS'].includes(p.status)),
      future: enabled.filter(p => ['PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 'DEVELOPMENT'].includes(p.status))
    };
  }, [allProjects]);

  return (
    <PublicLayoutShell>
      <HeroSection data={heroData as any} />
      <FoundersSection founders={leadership} loading={loadingLeadership} />

      {loadingSystems ? (
        <div className="flex items-center justify-center py-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
      ) : (
        <SystemsShowcase systems={systems} />
      )}

      <AssistantOrbit config={assistantData as any} services={services} />

      {loadingIndustries ? (
        <div className="flex items-center justify-center py-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
      ) : (
        <IndustriesShowcase industries={industries} />
      )}

      <ProjectsShowcase 
        recentProjects={eligibleProjects.recent} 
        futureProjects={eligibleProjects.future} 
        techStack={techStack}
        loading={loadingProjects}
      />

      {loadingRequirements ? (
        <div className="flex items-center justify-center py-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
      ) : (
        <RequirementsShowcase requirements={requirements} />
      )}

      <PricingShowcase packages={packages} loading={loadingPackages} />

      <section className="py-32 relative" id="solutions">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8">
            <div className="space-y-4">
              <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-primary">Core Infrastructure</h2>
              <p className="text-5xl md:text-6xl font-black tracking-tighter leading-none">The Systems Registry</p>
            </div>
          </div>
          {loadingServices ? (
            <div className="flex items-center justify-center py-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {services.map((service: any) => (
                <GlassCard key={service.id} className="group p-10 flex flex-col items-start border-primary/5 hover:border-primary/20">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-10 bg-primary/5 group-hover:scale-110 transition-transform duration-500 shadow-inner">
                    <Zap className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-2xl font-black mb-4 tracking-tight">{service.title}</h3>
                  <p className="text-muted-foreground leading-relaxed font-medium mb-8 line-clamp-3">{service.description}</p>
                  <Link href={`/services/${service.slug}`} className="pt-8 border-t border-border/10 w-full flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary opacity-0 group-hover:opacity-100 transition-all">Deep Dive Node <ArrowRight className="w-3" /></Link>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      </section>

      <ReadyToInnovate />
    </PublicLayoutShell>
  );
}
