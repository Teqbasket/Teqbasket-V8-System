'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Code, 
  Eye, 
  Save, 
  RotateCcw, 
  History, 
  ArrowLeft, 
  Loader2, 
  Monitor, 
  Smartphone, 
  Tablet,
  CheckCircle2, 
  ShieldCheck, 
  X,
  FileCode,
  Sparkles,
  ChevronRight,
  Split,
  Maximize2,
  Settings2,
  Trash2,
  Clock,
  Layout,
  Terminal,
  Layers,
  Binary,
  Lock,
  ShieldAlert,
  AlertTriangle
} from 'lucide-react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { saveContentVersion, rollbackNode } from '@/app/actions/cms-management';
import { parseTemplate } from '@/lib/template-parser';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { orderBy, limit, where } from 'firebase/firestore';

/**
 * APN Node Architect - SAFETY INTEGRATED v5.0
 * 
 * High-fidelity architectural workspace featuring HTML/CSS/JS editors.
 * Features:
 * - Desktop/Tablet/Mobile preview nodes.
 * - Code Integrity Sentinel (Blocks save on rendering errors).
 * - Advanced JS editing for authorized officers.
 */
export default function NodeArchitectEditor() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useUser();
  const { hasPermission } = usePermissions();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeLang, setActiveLang] = useState<'html' | 'css' | 'js'>('html');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [layoutMode, setLayoutMode] = useState<'tabs' | 'split'>('split');
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isFullscreenPreview, setIsFullscreenPreview] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);

  const { data: node, loading: nodeLoading } = useDocMesh<any>('managed_content', id as string);
  
  // Resolve Layout Template if linked
  const { data: layoutTemplate } = useDocMesh<any>('managed_content', node?.metadata?.templateId || '');

  // Real-time synchronization of history
  const historyConstraints = useMemo(() => [orderBy('createdAt', 'desc'), limit(10)], []);
  const { data: historyNodes } = useQueryMesh<any>(`managed_content/${id}/history`, historyConstraints);

  const [body, setBody] = useState({ html: '', css: '', js: '' });

  const isAuthorizedForCode = hasPermission(APN_PERMISSIONS.CMS_ADVANCED_CODE);

  // --- CODE INTEGRITY SENTINEL HANDSHAKE ---
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'APN_ARCHITECT_ERROR') {
        setRenderError(event.data.payload.msg);
      } else if (event.data.type === 'APN_ARCHITECT_SUCCESS') {
        setRenderError(null);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    if (node) {
      setBody({
        html: node.body?.html || '',
        css: node.body?.css || '',
        js: node.body?.jsConfig || ''
      });
    }
  }, [node]);

  const handleSaveDraft = async () => {
    if (!user || !id) return;
    
    // PRE-STABILIZATION SAFETY GUARD
    if (renderError) {
      toast({ 
        variant: 'destructive', 
        title: "Stabilization Blocked", 
        description: "A critical technical anomaly is preventing registry synchronization." 
      });
      return;
    }

    setIsProcessing(true);
    try {
      const payload = {
        html: body.html,
        css: body.css,
        jsConfig: isAuthorizedForCode ? body.js : (node.body?.jsConfig || '')
      };
      const result = await saveContentVersion(id as string, payload, 'Architectural Calibration');
      if (result.success) {
        toast({ title: "Node Synchronized", description: "Snapshot archived in history mesh." });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRollback = async (versionId: string) => {
    if (!confirm('Executive rollback request. Restore this historical node?')) return;
    setIsProcessing(true);
    try {
      const result = await rollbackNode(id as string, versionId);
      if (result.success) {
        toast({ title: "Rollback Complete", description: "Technical payload restored to registry." });
        setIsHistoryOpen(false);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const previewContent = useMemo(() => {
    let finalHtml = body.html;
    let finalCss = body.css;
    let finalJs = isAuthorizedForCode ? body.js : (node?.body?.jsConfig || '');

    if (layoutTemplate) {
      const templateVars = node?.metadata?.templateFields || {};
      finalHtml = parseTemplate(layoutTemplate.body?.html || '', templateVars);
      finalCss = (layoutTemplate.body?.css || '') + '\n' + body.css;
    }

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <script>
            window.onerror = function(msg, url, line, col, error) {
              window.parent.postMessage({ 
                type: 'APN_ARCHITECT_ERROR', 
                payload: { msg, line, col } 
              }, '*');
              return false;
            };
            
            // Heartbeat successful load
            window.onload = function() {
              window.parent.postMessage({ type: 'APN_ARCHITECT_SUCCESS' }, '*');
            };
          </script>
          <style>
            body { 
              margin: 0; 
              padding: 0; 
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; 
              color: #1a1a1a; 
              background: #ffffff; 
            }
            #apn-node-container {
              min-height: 100vh;
              padding: 40px;
              box-sizing: border-box;
            }
            ${finalCss}
          </style>
        </head>
        <body>
          <div id="apn-node-container">
            ${finalHtml}
          </div>
          <script>
            try {
              ${finalJs}
            } catch (e) {
              window.parent.postMessage({ 
                type: 'APN_ARCHITECT_ERROR', 
                payload: { msg: e.message, line: e.lineNumber } 
              }, '*');
            }
          </script>
        </body>
      </html>
    `;
  }, [body, layoutTemplate, node?.metadata?.templateFields, isAuthorizedForCode]);

  if (nodeLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Synchronizing Architect Mesh...</p>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col gap-6 animate-fade-in-up pb-8">
      {/* 1. Command Ribbon */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 px-2">
        <div className="flex items-center gap-6">
           <button onClick={() => router.back()} className="p-2 rounded-xl hover:bg-primary/10 transition-all group">
              <ArrowLeft className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
           </button>
           <div className="space-y-1">
              <div className="flex items-center gap-3">
                 <h1 className="text-2xl font-black tracking-tight uppercase leading-none">{node?.title}</h1>
                 <Badge variant="outline" className="font-mono text-[8px] opacity-60 bg-secondary/5 border-border/50 uppercase">{node?.displayId}</Badge>
              </div>
              <div className="flex items-center gap-4 text-[9px] font-black uppercase tracking-widest text-primary/60">
                 <span className="flex items-center gap-1.5"><Terminal className="w-3 h-3" /> Node Architect</span>
                 <span>•</span>
                 <span>{node?.category} Payload</span>
                 {isAuthorizedForCode && (
                   <>
                     <span>•</span>
                     <span className="text-accent flex items-center gap-1.5"><Binary className="w-3 h-3" /> Advanced Mode Active</span>
                   </>
                 )}
              </div>
           </div>
        </div>

        <div className="flex items-center gap-3">
           <div className="bg-secondary/20 p-1 rounded-2xl border border-border/50 flex items-center gap-1 mr-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setLayoutMode('tabs')}
                className={cn("rounded-xl h-9 text-[9px] font-black uppercase", layoutMode === 'tabs' ? "bg-background text-primary shadow-lg" : "text-muted-foreground")}
              >
                <Layers className="w-3.5 h-3.5 mr-2" /> Tabs
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setLayoutMode('split')}
                className={cn("rounded-xl h-9 text-[9px] font-black uppercase", layoutMode === 'split' ? "bg-background text-primary shadow-lg" : "text-muted-foreground")}
              >
                <Split className="w-3.5 h-3.5 mr-2" /> Split
              </Button>
           </div>
           
           <Button variant="outline" onClick={() => setIsHistoryOpen(true)} className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12 border-border/50">
              <History className="w-4 h-4" /> Version Ledger
           </Button>
           <Button 
            onClick={handleSaveDraft} 
            disabled={isProcessing || !!renderError} 
            className={cn(
              "rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12 shadow-2xl px-10",
              renderError ? "bg-muted cursor-not-allowed opacity-50" : "bg-primary"
            )}
           >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Stabilize Draft
           </Button>
        </div>
      </div>

      {/* 2. Main Architectural Mesh */}
      <div className="flex-1 flex flex-col xl:flex-row gap-6 overflow-hidden min-h-0">
         
         {/* Left: Code Orchestrator Mesh */}
         <Card className={cn(
           "border-none glass-card flex flex-col overflow-hidden transition-all duration-500",
           layoutMode === 'split' ? "flex-1" : "flex-[0.6]"
         )}>
            <CardHeader className="p-0 border-b border-border/30 bg-secondary/5">
               <Tabs value={activeLang} onValueChange={(v: any) => setActiveLang(v)} className="w-full">
                  <TabsList className="bg-transparent h-14 p-0 px-6 gap-8">
                     <TabsTrigger value="html" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                        <FileCode className="w-4 h-4" /> HTML
                     </TabsTrigger>
                     <TabsTrigger value="css" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                        <Sparkles className="w-4 h-4" /> CSS
                     </TabsTrigger>
                     <TabsTrigger value="js" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                        <Binary className="w-4 h-4" /> JS
                        {!isAuthorizedForCode && <Lock className="w-3 h-3 opacity-40 ml-1" />}
                     </TabsTrigger>
                  </TabsList>
               </Tabs>
            </CardHeader>
            
            <CardContent className="flex-1 p-0 relative overflow-hidden flex flex-col bg-gray-950">
               {layoutMode === 'split' ? (
                 <div className="flex-1 grid grid-cols-2 divide-x divide-white/10 overflow-hidden">
                    <div className="flex flex-col h-full overflow-auto custom-scrollbar">
                       <div className="p-4 bg-white/5 border-b border-white/5 flex items-center justify-between sticky top-0 z-10 backdrop-blur-md">
                          <span className="text-[8px] font-black uppercase tracking-[0.3em] text-white/40">HTML Mesh</span>
                          <FileCode className="w-3 h-3 text-white/20" />
                       </div>
                       <Editor
                          value={body.html}
                          onValueChange={code => setBody(prev => ({ ...prev, html: code }))}
                          highlight={code => Prism.highlight(code, Prism.languages.markup, 'markup')}
                          padding={30}
                          className="font-mono text-[13px] leading-relaxed text-gray-100 min-h-full"
                          textareaClassName="focus:outline-none"
                       />
                    </div>
                    <div className="flex flex-col h-full overflow-auto custom-scrollbar">
                       <div className="p-4 bg-white/5 border-b border-white/5 flex items-center justify-between sticky top-0 z-10 backdrop-blur-md">
                          <span className="text-[8px] font-black uppercase tracking-[0.3em] text-white/40">CSS Scoped Mesh</span>
                          <Sparkles className="w-3 h-3 text-white/20" />
                       </div>
                       <Editor
                          value={body.css}
                          onValueChange={code => setBody(prev => ({ ...prev, css: code }))}
                          highlight={code => Prism.highlight(code, Prism.languages.css, 'css')}
                          padding={30}
                          className="font-mono text-[13px] leading-relaxed text-gray-100 min-h-full"
                          textareaClassName="focus:outline-none"
                       />
                    </div>
                 </div>
               ) : (
                 <div className="flex-1 overflow-auto custom-scrollbar relative">
                    {activeLang === 'js' && !isAuthorizedForCode ? (
                      <div className="flex-1 h-full flex flex-col items-center justify-center space-y-6 p-12 text-center">
                         <div className="w-20 h-20 bg-destructive/10 rounded-[2rem] flex items-center justify-center border border-destructive/20">
                            <ShieldAlert className="w-10 h-10 text-destructive" />
                         </div>
                         <div className="space-y-2">
                            <h3 className="text-xl font-black text-white uppercase tracking-tight">Restricted Registry Node</h3>
                            <p className="text-gray-400 text-sm max-w-xs mx-auto">Advanced script editing requires specialized technical authorization from the Security Kernel.</p>
                         </div>
                      </div>
                    ) : (
                      <>
                        <Editor
                          value={activeLang === 'html' ? body.html : activeLang === 'css' ? body.css : body.js}
                          onValueChange={code => setBody(prev => ({ ...prev, [activeLang]: code }))}
                          highlight={code => {
                            if (activeLang === 'html') return Prism.highlight(code, Prism.languages.markup, 'markup');
                            if (activeLang === 'css') return Prism.highlight(code, Prism.languages.css, 'css');
                            return Prism.highlight(code, Prism.languages.javascript, 'javascript');
                          }}
                          padding={40}
                          className="font-mono text-[13px] leading-relaxed text-gray-100 min-h-full"
                          textareaClassName="focus:outline-none"
                        />
                        <div className="absolute top-4 right-8 opacity-20 pointer-events-none text-[8px] font-black uppercase tracking-[0.4em] text-white">
                          {activeLang.toUpperCase()} Mesh
                        </div>
                      </>
                    )}
                 </div>
               )}
            </CardContent>
         </Card>

         {/* Right: Real-time Projection Mesh with Safety Overlays */}
         <Card className={cn(
           "border-none glass-card flex flex-col overflow-hidden transition-all duration-500",
           layoutMode === 'split' ? "flex-1" : "flex-[0.4]",
           isFullscreenPreview ? "fixed inset-8 z-[200] shadow-[0_0_100px_rgba(0,0,0,0.4)]" : ""
         )}>
            <CardHeader className="p-4 border-b border-border/30 bg-secondary/5 flex flex-row items-center justify-between">
               <div className="flex items-center gap-4">
                  <h3 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                     <Eye className="w-4 h-4" /> Live Projection
                  </h3>
                  <div className="h-4 w-[1px] bg-border/50 mx-1" />
                  <div className="flex bg-background/50 p-1 rounded-xl border border-border/50">
                     <button 
                       onClick={() => setPreviewDevice('desktop')}
                       className={cn("p-1.5 rounded-lg transition-all", previewDevice === 'desktop' ? "bg-primary text-white" : "text-muted-foreground hover:bg-secondary/10")}
                       title="Desktop View (100%)"
                     >
                       <Monitor className="w-3.5 h-3.5" />
                     </button>
                     <button 
                       onClick={() => setPreviewDevice('tablet')}
                       className={cn("p-1.5 rounded-lg transition-all", previewDevice === 'tablet' ? "bg-primary text-white" : "text-muted-foreground hover:bg-secondary/10")}
                       title="Tablet View (768px)"
                     >
                       <Tablet className="w-3.5 h-3.5" />
                     </button>
                     <button 
                       onClick={() => setPreviewDevice('mobile')}
                       className={cn("p-1.5 rounded-lg transition-all", previewDevice === 'mobile' ? "bg-primary text-white" : "text-muted-foreground hover:bg-secondary/10")}
                       title="Mobile View (375px)"
                     >
                       <Smartphone className="w-3.5 h-3.5" />
                     </button>
                  </div>
               </div>
               <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => setIsFullscreenPreview(!isFullscreenPreview)} className="h-9 w-9 rounded-xl">
                     {isFullscreenPreview ? <X className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </Button>
               </div>
            </CardHeader>
            <CardContent className="flex-1 p-0 flex flex-col bg-slate-200/50 dark:bg-slate-900/50 relative overflow-hidden">
               {renderError && (
                 <div className="absolute inset-0 z-50 bg-destructive/10 backdrop-blur-md flex flex-col items-center justify-center p-12 text-center animate-fade-in-up">
                    <div className="w-20 h-20 bg-destructive/20 rounded-[2rem] flex items-center justify-center border border-destructive/40 mb-6 shadow-2xl">
                       <ShieldAlert className="w-10 h-10 text-destructive" />
                    </div>
                    <div className="space-y-2">
                       <h4 className="text-xl font-black uppercase text-destructive tracking-tight">Code Anomaly Detected</h4>
                       <p className="text-destructive font-bold text-xs max-w-sm mx-auto leading-relaxed border border-destructive/20 bg-destructive/5 p-4 rounded-2xl">
                          {renderError}
                       </p>
                       <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-4">Registry stabilization blocked until resolution.</p>
                    </div>
                 </div>
               )}

               <div className={cn(
                 "flex-1 transition-all duration-700 mx-auto bg-white shadow-2xl overflow-hidden relative",
                 previewDevice === 'desktop' ? "w-full" : 
                 previewDevice === 'tablet' ? "w-[768px] my-8 rounded-[2.5rem] border-[10px] border-gray-900 h-[90%]" :
                 "w-[375px] my-12 rounded-[3.5rem] border-[14px] border-gray-900 h-[700px]"
               )}>
                  <iframe 
                    className="w-full h-full border-none"
                    title="Node Projection Mesh"
                    srcDoc={previewContent}
                    sandbox="allow-scripts"
                  />
               </div>
               <div className="p-4 bg-background/80 backdrop-blur-md border-t border-border/30 text-center flex items-center justify-center gap-3">
                  <ShieldCheck className={cn("w-3 h-3", renderError ? "text-muted-foreground/30" : "text-primary")} />
                  <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
                    {renderError ? 'Technical Guard Active' : 'Registry Preview Stabilized'} • Advanced Logic Active • Sandboxed Node
                  </p>
               </div>
            </CardContent>
         </Card>
      </div>

      {/* History Dialog */}
      <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <History className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center">Version Ledger</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Clinical history of technical payload transitions.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-3 max-h-[50vh] overflow-y-auto custom-scrollbar pr-2">
             {!historyNodes || historyNodes.length === 0 ? (
               <div className="p-12 text-center border-2 border-dashed border-border/30 rounded-3xl opacity-40">
                  <Clock className="w-12 h-12 mx-auto mb-4" />
                  <p className="text-xs font-black uppercase tracking-widest">Registry history empty</p>
               </div>
             ) : (
               historyNodes.map((h: any) => (
                 <div key={h.id} className="flex items-center justify-between p-5 bg-secondary/10 rounded-2xl border border-transparent hover:border-primary/20 transition-all group">
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10">
                          <FileCode className="w-5 h-5 text-primary" />
                       </div>
                       <div>
                          <p className="font-bold text-sm leading-tight">{h.changeNote || 'Architectural Calibration'}</p>
                          <div className="flex items-center gap-3 mt-1 text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">
                             <span>{h.authorEmail}</span>
                             <span>•</span>
                             <span>{h.createdAt ? format(h.createdAt.toDate(), 'MMM dd, HH:mm:ss') : 'N/A'}</span>
                          </div>
                       </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleRollback(h.id)} className="rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest hover:text-primary">
                       <RotateCcw className="w-3.5 h-3.5" /> Rollback
                    </Button>
                 </div>
               ))
             )}
          </div>

          <DialogFooter>
             <Button variant="ghost" onClick={() => setIsHistoryOpen(true)} className="w-full rounded-xl h-12 font-black uppercase text-[10px] tracking-widest">Close Ledger</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}