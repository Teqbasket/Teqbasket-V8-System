'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  ShieldCheck, 
  Save, 
  Loader2, 
  RotateCcw, 
  History, 
  Eye, 
  Monitor, 
  Smartphone,
  ChevronLeft,
  ChevronRight,
  Plus, 
  Trash2, 
  AlertCircle, 
  FileCode, 
  Zap, 
  Terminal, 
  ShieldAlert, 
  Edit3, 
  X, 
  Bold, 
  Italic, 
  List, 
  Heading1, 
  Heading2, 
  Rocket, 
  Search, 
  Sparkles 
} from 'lucide-react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';

// --- PRISM GLOBAL STABILIZATION ---
if (typeof window !== 'undefined') {
  window.Prism = window.Prism || Prism;
}

import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { 
  stabilizeManagedNode, 
  saveContentVersion, 
  rollbackNode,
  publishManagedNode,
  purgeManagedNode,
  bootstrapLegalRegistry
} from '@/app/actions/cms-management';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { where, orderBy, limit } from 'firebase/firestore';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusIndicator } from '@/components/shared/status-indicator';

/**
 * AUTHORITATIVE SANITIZATION NODE
 */
const cleanHtmlPayload = (html: string) => {
  if (typeof window === 'undefined' || !html) return html || '';
  return html
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, '')
    .replace(/<iframe\b[^>]*>([\s\S]*?)<\/iframe>/gim, '')
    .replace(/<object\b[^>]*>([\s\S]*?)<\/object>/gim, '')
    .replace(/<embed\b[^>]*>([\s\S]*?)<\/embed>/gim, '')
    .replace(/<form\b[^>]*>([\s\S]*?)<\/form>/gim, '')
    .replace(/\bon\w+\s*=\s*['"][^'"]*['"]/gim, '')
    .replace(/\bon\w+\s*=\s*[^\s>]+/gim, '')
    .replace(/href\s*=\s*['"]\s*javascript:[^'"]*['"]/gim, 'href="#"')
    .replace(/<!DOCTYPE.*?>/gi, '')
    .replace(/<html.*?>/gi, '')
    .replace(/<\/html>/gi, '')
    .replace(/<head.*?>[\s\S]*?<\/head>/gi, '')
    .replace(/<body.*?>/gi, '')
    .replace(/<\/body>/gi, '');
};

const validateHTML = (html: string) => {
  if (typeof window === 'undefined') return true;
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    return doc.body !== null;
  } catch (e) {
    return false;
  }
};

export default function LegalSettingsPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [editMode, setEditMode] = useState<'visual' | 'code'>('visual');
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isMetaOpen, setIsMetaOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [body, setBody] = useState({ html: '', css: '' });
  const [metaForm, setMetaForm] = useState({ title: '', slug: '', status: 'draft' as any });

  const visualEditorRef = useRef<HTMLDivElement>(null);

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);

  const { data: legalNodes, loading: loadingNodes } = useQueryMesh<any>(
    'managed_content',
    [where('category', '==', 'LEGAL'), where('isDeleted', '==', false)],
    50,
    permissionsLoaded && canManage
  );

  const activeNode = useMemo(() => 
    legalNodes.find(n => n.id === activeNodeId), 
    [legalNodes, activeNodeId]
  );

  const historyConstraints = useMemo(() => [orderBy('createdAt', 'desc'), limit(10)], []);
  const { data: historyNodes } = useQueryMesh<any>(
    `managed_content/${activeNodeId}/history`, 
    historyConstraints,
    10,
    !!activeNodeId && activeNodeId !== 'new'
  );

  useEffect(() => {
    if (activeNode) {
      setBody({
        html: activeNode.body?.html || '',
        css: activeNode.body?.css || ''
      });
      setMetaForm({
        title: activeNode.title || '',
        slug: activeNode.slug || '',
        status: activeNode.status || 'draft'
      });
      if (visualEditorRef.current) {
        visualEditorRef.current.innerHTML = activeNode.body?.html || '';
      }
    }
  }, [activeNode]);

  const handleModeSwitch = (newMode: 'visual' | 'code') => {
    if (newMode === editMode) return;
    
    if (editMode === 'visual' && visualEditorRef.current) {
      const html = visualEditorRef.current.innerHTML;
      if (!validateHTML(html)) {
        toast({ 
          variant: 'destructive', 
          title: 'Validation Anomaly', 
          description: 'Malformed HTML detected. Resolve before switching.' 
        });
        return;
      }
      setBody(prev => ({ ...prev, html }));
    } 
    else if (editMode === 'code' && visualEditorRef.current) {
      visualEditorRef.current.innerHTML = body.html;
    }
    
    setEditMode(newMode);
  };

  const execCommand = (command: string, value: string = '') => {
    if (editMode !== 'visual') return;
    document.execCommand(command, false, value);
    visualEditorRef.current?.focus();
    if (visualEditorRef.current) {
      setBody(prev => ({ ...prev, html: visualEditorRef.current!.innerHTML }));
    }
  };

  const handleSaveDraft = async () => {
    if (!user || !activeNodeId) return;

    let htmlToSave = body.html;
    if (editMode === 'visual' && visualEditorRef.current) {
      htmlToSave = visualEditorRef.current.innerHTML;
    }

    if (!validateHTML(htmlToSave)) {
      toast({ variant: 'destructive', title: 'Registry Blocked', description: 'Malformed HTML detected.' });
      return;
    }

    setIsProcessing('save');
    try {
      const result = await saveContentVersion(activeNodeId, { ...body, html: htmlToSave }, 'Technical Alignment');
      if (result.success) {
        setBody(prev => ({ ...prev, html: htmlToSave }));
        toast({ title: "Draft Synchronized" });
      } else {
        toast({ variant: 'destructive', title: 'Save Failed', description: result.error });
      }
    } catch (err: any) {
      toast({ variant: 'destructive', title: 'Critical Error', description: err.message });
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePublish = async () => {
    if (!user || !activeNodeId) return;

    let htmlToSave = body.html;
    if (editMode === 'visual' && visualEditorRef.current) {
      htmlToSave = visualEditorRef.current.innerHTML;
    }

    if (!confirm('EXECUTE LIVE PUBLICATION?')) return;
    
    setIsProcessing('publish');
    try {
      await saveContentVersion(activeNodeId, { ...body, html: htmlToSave }, 'Final Update');
      const result = await publishManagedNode(activeNodeId, true);
      if (result.success) {
        setBody(prev => ({ ...prev, html: htmlToSave }));
        setMetaForm(prev => ({ ...prev, status: 'published' }));
        toast({ title: "Document Live" });
      } else {
        toast({ variant: 'destructive', title: 'Publication Failure', description: result.error });
      }
    } catch (err: any) {
      toast({ variant: 'destructive', title: 'Critical Error', description: err.message });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleUnpublish = async () => {
    if (!user || !activeNodeId) return;
    setIsProcessing('publish');
    try {
      const result = await publishManagedNode(activeNodeId, false);
      if (result.success) {
        setMetaForm(prev => ({ ...prev, status: 'draft' }));
        toast({ title: "Node Retracted" });
      } else {
        toast({ variant: 'destructive', title: 'Retraction Failed', description: result.error });
      }
    } catch (err: any) {
      toast({ variant: 'destructive', title: 'Critical Error', description: err.message });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSaveMeta = async () => {
    if (!user || !activeNodeId) return;
    setIsProcessing('meta');
    try {
      const result = await stabilizeManagedNode({
        id: activeNodeId,
        title: metaForm.title,
        slug: metaForm.slug
      });
      if (result.success) {
        toast({ title: "Metadata Stabilized" });
        setIsMetaOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleCreateNode = async () => {
    if (!user) return;
    setIsProcessing('create');
    try {
      const result = await stabilizeManagedNode({
        title: 'New Legal Instrument',
        slug: 'policy-' + Date.now(),
        category: 'LEGAL',
        status: 'draft',
        body: { html: '<h1>New Policy</h1><p>Initialize narrative here.</p>', css: '' }
      });
      if (result.success) {
        setActiveNodeId(result.id);
        toast({ title: "Instrument Initialized" });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleBootstrap = async () => {
    setIsProcessing('bootstrap');
    try {
      const result = await bootstrapLegalRegistry();
      if (result.success) {
        toast({ title: "Baseline Mesh Initialized", description: "Standard draft nodes created in registry." });
      } else {
        toast({ variant: "destructive", title: "Bootstrap Failed", description: result.error });
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "Technical Anomaly", description: err.message });
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (id: string) => {
    if (!confirm('EXECUTE PERMANENT PURGE?')) return;
    setIsProcessing(id);
    try {
       const res = await purgeManagedNode(id);
       if (res.success) {
          toast({ title: "Node Purged" });
          if (activeNodeId === id) setActiveNodeId(null);
       }
    } finally {
       setIsProcessing(null);
    }
  };

  const handleRollback = async (versionId: string) => {
    setIsProcessing('rollback');
    try {
      const result = await rollbackNode(activeNodeId!, versionId);
      if (result.success) {
        toast({ title: "Rollback Complete" });
        setIsHistoryOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const filteredNodes = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return legalNodes.filter(n => n.title.toLowerCase().includes(q) || n.slug.toLowerCase().includes(q));
  }, [legalNodes, searchQuery]);

  const previewContent = useMemo(() => {
    const currentRawHtml = (editMode === 'visual' && visualEditorRef.current) 
      ? visualEditorRef.current.innerHTML 
      : body.html;

    const sanitizedHtml = cleanHtmlPayload(currentRawHtml);

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { padding: 40px; font-family: -apple-system, sans-serif; line-height: 1.8; font-size: 16px; color: #1a1a1a; background: #fff; }
            h1, h2, h3 { color: #082A52; margin-top: 1.5em; text-transform: uppercase; font-weight: 800; line-height: 1.2; }
            p { margin-bottom: 1.25em; }
            ${body.css || ''}
          </style>
        </head>
        <body>
          <div id="apn-legal-mesh">
            ${sanitizedHtml || ''}
          </div>
        </body>
      </html>
    `;
  }, [body, editMode]);

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (err as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-6 p-6 bg-destructive/5 rounded-2xl border border-destructive/20 space-y-4 text-left max-w-md mx-auto animate-fade-in-up">
        <div className="flex items-center gap-3 border-b border-destructive/10 pb-3">
           <Terminal className="w-4 h-4 text-destructive" />
           <h4 className="text-[10px] font-black uppercase tracking-widest text-destructive">Diagnostic Sentinel</h4>
        </div>
        <div className="p-3 bg-background/5 rounded-xl border border-destructive/10">
           <p className="text-[11px] font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
        </div>
        <div className="flex flex-wrap gap-3">
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[9px] tracking-widest rounded-lg h-9 px-4 gap-2">
                <ExternalLink className="w-3.5 h-3.5" /> Initialize Index
             </Button>
           )}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-lg border-destructive/20 text-destructive h-9 px-4 gap-2 text-[9px] font-black uppercase tracking-widest">
              <Copy className="w-3.5 h-3.5" /> Copy Details
           </Button>
        </div>
      </div>
    );
  };

  if (!canManage && permissionsLoaded) {
    return <EmptyState icon={ShieldAlert} title="Access Denied" description="Unauthorized clearance." />;
  }

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col md:flex-row gap-6 md:gap-8 animate-fade-in-up">
      <Card className={cn(
        "w-full md:w-80 border-none glass-card flex flex-col shrink-0 overflow-hidden",
        activeNodeId ? "hidden md:flex" : "flex"
      )}>
        <CardHeader className="p-6 border-b border-border/30 bg-secondary/5 space-y-4">
           <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-black uppercase tracking-tight">Registry</CardTitle>
              <div className="flex gap-1">
                 <Button variant="ghost" size="icon" onClick={handleBootstrap} title="Bootstrap Baseline" className="rounded-xl h-10 w-10 text-primary">
                    <Sparkles className="w-5 h-5" />
                 </Button>
                 <Button variant="ghost" size="icon" onClick={handleCreateNode} className="rounded-xl h-10 w-10">
                    <Plus className="w-5 h-5" />
                 </Button>
              </div>
           </div>
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground opacity-40" />
              <Input 
                placeholder="Query Registry..." 
                className="pl-9 h-10 text-xs rounded-xl bg-background"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
           </div>
        </CardHeader>
        <CardContent className="flex-1 p-3 overflow-y-auto custom-scrollbar space-y-1">
           {loadingNodes ? (
             <div className="flex flex-col items-center justify-center p-12 space-y-4 opacity-40">
               <Loader2 className="w-6 h-6 animate-spin text-primary" />
             </div>
           ) : filteredNodes.length === 0 ? (
              <div className="p-8 text-center opacity-40 uppercase font-black text-[9px] tracking-widest">
                 No nodes resolved
              </div>
           ) : (
             filteredNodes.map((n) => (
               <button 
                key={n.id} 
                onClick={() => setActiveNodeId(n.id)} 
                className={cn(
                  "w-full text-left p-4 rounded-2xl transition-all border border-transparent",
                  activeNodeId === n.id ? "bg-primary text-white shadow-lg" : "hover:bg-secondary/10"
                )}
               >
                 <div className="min-w-0">
                   <p className="font-bold text-sm truncate uppercase">{n.title}</p>
                   <p className={cn("text-[8px] font-black uppercase tracking-widest mt-1", activeNodeId === n.id ? "text-white/60" : "text-primary/60")}>
                      {n.status}
                   </p>
                 </div>
               </button>
             ))
           )}
        </CardContent>
      </Card>

      <div className={cn("flex-1 flex flex-col gap-6 min-w-0", !activeNodeId ? "hidden md:flex" : "flex")}>
        {!activeNodeId ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-8 p-12 text-center opacity-40">
             <ShieldCheck className="w-16 h-16 text-primary" />
             <p className="text-xl font-black uppercase tracking-widest">Select Instrument</p>
             <div className="p-8 bg-secondary/10 rounded-[2.5rem] border border-border/30 max-w-sm">
                <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                   Click the <Sparkles className="inline w-3 h-3 text-primary" /> icon to initialize the standard baseline policy mesh (Privacy, Terms, Cookies).
                </p>
             </div>
          </div>
        ) : (
          <>
            <Card className="border-none glass-card p-6 flex flex-col lg:flex-row items-center justify-between gap-6">
               <div className="flex items-center gap-6 flex-1 min-w-0">
                  <button onClick={() => setActiveNodeId(null)} className="md:hidden p-2 rounded-xl hover:bg-secondary/10">
                     <ChevronLeft className="w-6 h-6" />
                  </button>
                  <div className="space-y-1 min-w-0">
                     <div className="flex items-center gap-3">
                        <h2 className="text-2xl font-black uppercase truncate">{metaForm.title}</h2>
                        <StatusIndicator status={metaForm.status} label={metaForm.status} />
                     </div>
                     <button onClick={() => setIsMetaOpen(true)} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                        <Edit3 className="w-3 h-3" /> Edit Meta
                     </button>
                  </div>
               </div>
               <div className="flex items-center gap-3">
                  <Button variant="outline" onClick={() => setIsHistoryOpen(true)} className="rounded-xl h-11 px-5">
                     <History className="w-4 h-4 mr-2" /> Ledger
                  </Button>
                  <Button variant="outline" onClick={handleSaveDraft} disabled={isProcessing !== null} className="rounded-xl h-11 border-primary/20 text-primary">
                     {isProcessing === 'save' ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> : <Save className="w-3.5 h-3.5 mr-2" />}
                     Save Draft
                  </Button>
                  {metaForm.status === 'published' ? (
                    <Button onClick={handleUnpublish} variant="secondary" className="rounded-xl h-11">Retract</Button>
                  ) : (
                    <Button onClick={handlePublish} className="rounded-xl h-11 bg-primary text-white shadow-3xl">
                       {isProcessing === 'publish' ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> : <Rocket className="w-3.5 h-3.5 mr-2" />}
                       Establish Live
                    </Button>
                  )}
               </div>
            </Card>

            <div className="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-6 overflow-hidden min-h-0">
               <Card className="border-none glass-card flex flex-col overflow-hidden">
                  <header className="p-4 px-6 border-b border-border/10 bg-secondary/5 flex justify-between items-center">
                     <div className="flex bg-background/80 p-1 rounded-xl border">
                        <button onClick={() => handleModeSwitch('visual')} className={cn("px-4 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all", editMode === 'visual' ? "bg-primary text-white shadow-lg" : "text-muted-foreground")}>Visual</button>
                        <button onClick={() => handleModeSwitch('code')} className={cn("px-4 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all", editMode === 'code' ? "bg-primary text-white shadow-lg" : "text-muted-foreground")}>Code</button>
                     </div>
                     <Badge variant="outline" className="text-[7px] font-mono opacity-40">HTML</Badge>
                  </header>
                  <CardContent className="flex-1 p-0 overflow-hidden bg-white dark:bg-gray-950 flex flex-col">
                     {editMode === 'visual' ? (
                       <div className="flex-1 flex flex-col overflow-hidden">
                          <div className="p-2 border-b bg-secondary/10 flex flex-wrap gap-1">
                             <Button variant="ghost" size="icon" onClick={() => execCommand('bold')} className="h-8 w-8"><Bold className="w-4 h-4" /></Button>
                             <Button variant="ghost" size="icon" onClick={() => execCommand('italic')} className="h-8 w-8"><Italic className="w-4 h-4" /></Button>
                             <Button variant="ghost" size="icon" onClick={() => execCommand('insertUnorderedList')} className="h-8 w-8"><List className="w-4 h-4" /></Button>
                             <Button variant="ghost" size="icon" onClick={() => execCommand('formatBlock', 'h1')} className="h-8 w-8"><Heading1 className="w-4 h-4" /></Button>
                             <Button variant="ghost" size="icon" onClick={() => execCommand('formatBlock', 'h2')} className="h-8 w-8"><Heading2 className="w-4 h-4" /></Button>
                          </div>
                          <div 
                            ref={visualEditorRef}
                            contentEditable
                            suppressContentEditableWarning
                            className="flex-1 overflow-y-auto p-10 outline-none font-medium leading-relaxed prose dark:prose-invert max-w-none text-slate-800 dark:text-slate-200"
                            onBlur={() => {
                              if (visualEditorRef.current) {
                                setBody(prev => ({ ...prev, html: visualEditorRef.current!.innerHTML }));
                              }
                            }}
                          />
                       </div>
                     ) : (
                       <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-gray-950">
                          <Editor
                            value={body.html}
                            onValueChange={code => setBody(prev => ({ ...prev, html: code }))}
                            highlight={code => Prism.highlight(code, Prism.languages.markup, 'markup')}
                            padding={0}
                            className="font-mono text-sm leading-relaxed text-gray-300 min-h-full"
                            textareaClassName="focus:outline-none"
                            style={{ fontFamily: '"Source Code Pro", monospace' }}
                          />
                       </div>
                     )}
                  </CardContent>
               </Card>

               <Card className="border-none glass-card flex flex-col overflow-hidden">
                  <header className="p-4 px-6 border-b border-border/10 bg-secondary/5 flex items-center justify-between">
                     <h3 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                        <Eye className="w-4 h-4" /> Projection
                     </h3>
                     <div className="flex bg-background/50 p-1 rounded-xl border">
                        <button onClick={() => setPreviewDevice('desktop')} className={cn("p-1.5 rounded-lg", previewDevice === 'desktop' ? "bg-primary text-white" : "opacity-40")}><Monitor className="w-3.5 h-3.5" /></button>
                        <button onClick={() => setPreviewDevice('mobile')} className={cn("p-1.5 rounded-lg", previewDevice === 'mobile' ? "bg-primary text-white" : "opacity-40")}><Smartphone className="w-3.5 h-3.5" /></button>
                     </div>
                  </header>
                  <CardContent className="flex-1 p-0 overflow-hidden relative bg-slate-200/50 dark:bg-slate-900/50 flex justify-center items-center">
                     <div className={cn(
                       "transition-all duration-700 mx-auto bg-white shadow-3xl overflow-hidden relative",
                       previewDevice === 'desktop' ? "w-full h-full" : "w-[375px] h-[90%] rounded-[3rem] border-[12px] border-gray-900"
                     )}>
                        <iframe className="w-full h-full border-none" title="Legal Projection" srcDoc={previewContent} sandbox="allow-same-origin" />
                     </div>
                  </CardContent>
               </Card>
            </div>
          </>
        )}
      </div>

      <Dialog open={isMetaOpen} onOpenChange={setIsMetaOpen}>
        <DialogContent className="glass-card border-none max-w-md rounded-[2.5rem] p-10">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-2xl font-black uppercase">Metadata</DialogTitle>
          </DialogHeader>
          <div className="py-6 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase ml-1">Title</Label>
                <Input value={metaForm.title} onChange={e => setMetaForm({...metaForm, title: e.target.value})} className="h-12 rounded-xl" />
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase ml-1">Slug</Label>
                <Input value={metaForm.slug} onChange={e => setMetaForm({...metaForm, slug: e.target.value})} className="h-12 rounded-xl font-mono text-xs" />
             </div>
          </div>
          <DialogFooter className="gap-3">
             <Button variant="ghost" onClick={() => setIsMetaOpen(false)}>Cancel</Button>
             <Button onClick={handleSaveMeta} disabled={isProcessing === 'meta'}>Update Meta</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <History className="w-10 h-10 text-primary mx-auto" />
             <DialogTitle className="text-3xl font-black uppercase tracking-tight">Ledger</DialogTitle>
          </DialogHeader>
          <div className="py-8 space-y-3 max-h-[50vh] overflow-y-auto custom-scrollbar pr-2">
             {historyNodes.map((h: any) => (
               <div key={h.id} className="flex items-center justify-between p-5 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all">
                  <div className="text-left">
                     <p className="font-bold text-sm uppercase">{h.changeNote || 'Manual Sync'}</p>
                     <p className="text-[9px] font-black uppercase text-muted-foreground mt-1">{h.authorEmail} • {h.createdAt ? format(h.createdAt.toDate(), 'MMM dd, HH:mm') : 'Sync'}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => handleRollback(h.id)} disabled={isProcessing !== null} className="rounded-xl h-10 px-5 gap-2 font-black uppercase text-[9px]">
                     <RotateCcw className="w-3.5 h-3.5" /> Restore
                  </Button>
               </div>
             ))}
          </div>
          <DialogFooter><Button variant="ghost" onClick={() => setIsHistoryOpen(false)} className="w-full">Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
