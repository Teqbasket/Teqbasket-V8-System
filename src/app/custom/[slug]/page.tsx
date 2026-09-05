'use client';

import React, { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Loader2, 
  ShieldCheck, 
  ChevronRight,
  Zap,
  Layout,
  Lock,
  Globe,
  Share2,
  Clock,
  ArrowLeft
} from 'lucide-react';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, limit } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassButton } from '@/components/shared/glass';
import { parseTemplate } from '@/lib/template-parser';
import type { ManagedContentNode } from '@/types/domain';
import { format } from 'date-fns';
import Link from 'next/link';

/**
 * APN Custom Page Viewport - REGISTRY PROJECTION v1.0
 * 
 * Clinical public viewport for bespoke content nodes engineered in the CMS.
 * Dynamically resolves technical payloads and applies layout blueprints.
 */
export default function CustomPageNode() {
  const { slug } = useParams();
  const router = useRouter();

  // --- REGISTRY HANDSHAKE MESH ---
  const { data: nodes, loading, error } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('slug', '==', slug),
      where('status', '==', 'published'),
      where('category', '==', 'CUSTOM'),
      limit(1)
    ]
  );

  const node = nodes[0];

  // Resolve Layout Template if linked
  const { data: layoutTemplate } = useDocMesh<any>('managed_content', node?.metadata?.templateId || '');

  const projectionContent = useMemo(() => {
    if (!node?.body) return '';
    
    let finalHtml = node.body.html;
    let finalCss = node.body.css;
    const finalJs = node.body.jsConfig || '';

    if (layoutTemplate) {
      const templateVars = node.metadata?.templateFields || {};
      finalHtml = parseTemplate(layoutTemplate.body?.html || '', templateVars);
      finalCss = (layoutTemplate.body?.css || '') + '\n' + finalCss;
    }

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { 
              margin: 0; 
              padding: 0; 
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; 
              color: #1a1a1a; 
              background: transparent; 
              line-height: 1.6;
            }
            ${finalCss}
          </style>
        </head>
        <body>
          <div id="apn-custom-mesh">
            ${finalHtml}
          </div>
          <script>
            try {
              ${finalJs}
            } catch (e) {
              console.error('[CUSTOM NODE] Script execution failure:', e.message);
            }
          </script>
        </body>
      </html>
    `;
  }, [node, layoutTemplate]);

  if (loading) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center bg-background space-y-6">
          <div className="relative">
            <Loader2 className="w-16 h-16 text-primary animate-spin" />
            <Layout className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-primary/40" />
          </div>
          <div className="text-center space-y-1">
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Registry Synchronizing</p>
            <p className="text-xs font-bold text-muted-foreground opacity-60 uppercase tracking-widest">Resolving Custom Architecture...</p>
          </div>
        </div>
      </PublicLayoutShell>
    );
  }

  if (!node || error) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center bg-background p-12 text-center space-y-10 animate-fade-in-up">
          <div className="w-24 h-24 bg-secondary/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-border/50">
            <Layout className="w-12 h-12 text-muted-foreground/30" />
          </div>
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight uppercase">Node Not Resolved</h1>
            <p className="text-muted-foreground font-medium text-lg max-w-md mx-auto leading-relaxed">
              The requested bespoke landing node has not been clinically stabilized or is currently in draft state.
            </p>
          </div>
          <Button onClick={() => router.push('/')} className="rounded-2xl px-10 h-14 font-black uppercase text-[10px] tracking-widest bg-primary shadow-2xl">
            Return to Origin
          </Button>
        </div>
      </PublicLayoutShell>
    );
  }

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col pt-20">
        <main className="flex-1 w-full max-w-[1600px] mx-auto px-0 pb-32">
          {/* Main Projection Mesh */}
          <div className="bg-background relative min-h-[800px] overflow-hidden">
             <iframe 
               className="w-full h-full min-h-[1000px] border-none"
               title={`${node.title} Projection`}
               srcDoc={projectionContent}
               sandbox="allow-scripts"
             />
             
             {/* Identity Beacon Overlay (Staff Only / Debug) */}
             <div className="absolute top-8 left-8 flex items-center gap-4 opacity-0 hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                <Badge variant="outline" className="bg-background/80 backdrop-blur-md border-primary/20 text-primary font-black uppercase text-[8px] tracking-widest px-4 h-8 flex items-center">
                   {node.displayId} • {node.title}
                </Badge>
             </div>
          </div>

          {/* Security & Registry Terminus */}
          <div className="mt-20 px-6 text-center space-y-10 opacity-30 select-none">
            <div className="flex items-center justify-center gap-8">
               <div className="h-px w-24 bg-foreground" />
               <ShieldCheck className="w-6 h-6" />
               <div className="h-px w-24 bg-foreground" />
            </div>
            <div className="space-y-4">
              <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground leading-loose">
                APN-CUSTOM-NODE-VERIFIED • {node.displayId} • REGISTRY STABILIZED
              </p>
              <div className="flex justify-center gap-6 text-[8px] font-black uppercase tracking-widest">
                <span>SLUG: {node.slug}</span>
                <span>VERSION: {node.version || 1}.0</span>
                <span>MESH: PRODUCTION-V8</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </PublicLayoutShell>
  );
}
