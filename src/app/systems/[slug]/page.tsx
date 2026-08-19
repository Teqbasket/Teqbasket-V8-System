'use client';

import React, { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Cpu, 
  Loader2, 
  ShieldCheck, 
  ExternalLink,
  ChevronRight,
  Globe,
  Zap,
  Briefcase
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, limit } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassNav, GlassButton } from '@/components/shared/glass';
import type { ManagedContentNode } from '@/types/domain';
import Link from 'next/link';

export default function SystemDetailPage() {
  const { slug } = useParams();
  const router = useRouter();

  const { data: nodes, loading } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('slug', '==', slug),
      where('status', '==', 'published'),
      where('category', '==', 'SYSTEM'),
      limit(1)
    ]
  );

  const system = nodes[0];

  const previewContent = useMemo(() => {
    if (!system?.body) return '';
    return `
      <html>
        <head>
          <style>
            body { margin: 0; padding: 0; font-family: sans-serif; color: #111; background: transparent; }
            ${system.body.css || ''}
          </style>
        </head>
        <body>
          ${system.body.html || ''}
        </body>
      </html>
    `;
  }, [system]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Synchronizing System Node...</p>
      </div>
    );
  }

  if (!system) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-12 text-center space-y-8">
        <div className="w-20 h-20 bg-destructive/10 rounded-[2rem] flex items-center justify-center mx-auto">
          <Briefcase className="w-10 h-10 text-destructive" />
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight">System Node Not Resolved</h1>
          <p className="text-muted-foreground font-medium">The requested solution has not been clinically stabilized in our registry.</p>
        </div>
        <Button onClick={() => router.push('/systems')} variant="outline" className="rounded-2xl px-10">Return to Directory</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative flex flex-col selection:bg-primary selection:text-primary-foreground">
      {/* Background Mesh */}
      <div className="fixed inset-0 -z-10 liquid-mesh opacity-20" />

      {/* Navigation Ribbon */}
      <GlassNav className="px-6 h-20 flex items-center justify-between border-t-0 border-x-0">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => router.back()}
              className="p-2 rounded-xl hover:bg-primary/10 transition-all group"
            >
              <ArrowLeft className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
            </button>
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg">
                <Cpu className="text-primary-foreground w-6 h-6" />
              </div>
              <div className="flex flex-col hidden sm:flex">
                <span className="font-black text-lg tracking-tighter leading-none">APN WebWorks</span>
                <span className="text-[9px] font-black text-primary uppercase tracking-[0.3em]">Business OS</span>
              </div>
            </Link>
          </div>
          
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-mono text-[9px] px-3 h-8 hidden md:flex items-center">{system.displayId}</Badge>
            <Link href="/bookings/new">
              <GlassButton className="px-8 h-12 bg-primary text-primary-foreground border-primary text-xs">
                Request Deployment
                <ChevronRight className="w-4 h-4 ml-2" />
              </GlassButton>
            </Link>
          </div>
        </div>
      </GlassNav>

      {/* System Identity Header */}
      <section className="pt-24 pb-12 px-6 max-w-7xl mx-auto w-full space-y-6 text-center sm:text-left">
         <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-primary uppercase tracking-widest">
            <Zap className="w-3 h-3" /> System Architecture Mesh
         </div>
         <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-gradient leading-none">
           {system.title}
         </h1>
         <p className="text-lg md:text-xl text-muted-foreground max-w-3xl font-medium leading-relaxed">
           {system.description}
         </p>
      </section>

      {/* Node Architect Payload (HTML/CSS) */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 pb-32">
        <div className="bg-background/40 backdrop-blur-3xl rounded-[3rem] border border-border/40 shadow-2xl overflow-hidden min-h-[600px] relative">
          <iframe 
            className="w-full h-full min-h-[800px] border-none"
            title={`${system.title} Projection`}
            srcDoc={previewContent}
            sandbox="allow-scripts"
          />
          
          {/* Security Overlay Label */}
          <div className="absolute bottom-8 right-8 flex items-center gap-2 px-4 py-2 bg-background/80 backdrop-blur-xl rounded-2xl border border-border/50 opacity-40 hover:opacity-100 transition-opacity">
             <ShieldCheck className="w-4 h-4 text-primary" />
             <span className="text-[8px] font-black uppercase tracking-widest">Secure UI Propagation Verified</span>
          </div>
        </div>
      </main>

      <footer className="py-20 border-t border-border/40 bg-background/50 backdrop-blur-3xl">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-6">
          <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground/60">
            APN-SYSTEM-ID: {system.displayId} • ENCRYPTED PROJECTION • ZERO-TRUST MESH
          </p>
          <Link href="/systems" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary hover:underline">
            Browse Full Registry <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
      </footer>
    </div>
  );
}
