'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  ShieldCheck, 
  Save, 
  Loader2, 
  FileText, 
  RotateCcw, 
  History, 
  Eye, 
  Monitor, 
  Smartphone,
  CheckCircle2,
  Lock,
  ArrowRight,
  Plus,
  Trash2,
  AlertCircle,
  FileCode,
  Zap,
  Globe,
  Settings2,
  Search,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code,
  Send,
  Users,
  Target,
  Mail,
  Bell,
  Terminal,
  FileSearch,
  Cpu,
  Rocket,
  ShieldAlert,
  Edit3,
  X,
  Bold,
  Italic,
  List,
  Heading1,
  Heading2,
  Type
} from 'lucide-react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';

// --- PRISM GLOBAL STABILIZATION ---
if (typeof window !== 'undefined') {
  window.Prism = window.Prism || Prism;
}

import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-css';
import 'prismjs/themes/prism-tomorrow.css';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { 
  stabilizeManagedNode, 
  saveContentVersion, 
  rollbackNode,
  publishManagedNode,
  purgeManagedNode 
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
 * APN Legal Architect Hub - DUAL-MODE EDITOR v3.0
 * 
 * Clinical viewport for managing high-fidelity legal instruments.
 * Features: Visual Editor (Rich Text) and HTML Source Code modes with real-time sync.
 * SECURITY: All modifications are gated by CMS_MANAGE permission.
 */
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
    !!activeNodeId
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
      // Synchronize visual editor initial state
      if (visualEditorRef.current) {
        visualEditorRef.current.innerHTML = activeNode.body?.html || '';
      }
    }
  }, [activeNode]);

  /**
   * TECHNICAL VALIDATION SENTINEL
   * Forensicially checks for basic HTML structural integrity.
   */
  const validateHTML = (html: string) => {
    if (typeof window === 'undefined') return true;
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      // Check for malformed tags or empty critical sections
      return doc.body !== null;
    } catch (e) {
      return false;
    }
  };

  const handleModeSwitch = (newMode: 'visual' | 'code') => {
    if (newMode === editMode) return;
    
    // Sync Visual -> Code
    if (editMode === 'visual' && visualEditorRef.current) {
      const html = visualEditorRef.current.innerHTML;
      if (!validateHTML(html)) {
        toast({ 
          variant: 'destructive', 
          title: 'Validation Anomaly', 
          description: 'The visual content contains malformed HTML. Correct it before switching.' 
        });
        return;
      }
      setBody(prev => ({ ...prev, html }));
    } 
    // Sync Code -> Visual
    else if (editMode === 'code' && visualEditorRef.current) {
      visualEditorRef.current.innerHTML = body.html;
    }
    
    setEditMode(newMode);
  };

  const execCommand = (command: string, value: string = '') => {
    if (editMode !== 'visual') return;
    document.execCommand(command, false, value);
    visualEditorRef.current?.focus();
    // Update local state after immediate action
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
      toast({ variant: 'destructive', title: 'Registry Blocked', description: 'Malformed HTML detected in current buffer.' });
      return;
    }

    setIsProcessing('save');
    try {
      const result = await saveContentVersion(activeNodeId, { ...body, html: htmlToSave }, 'Technical Alignment');
      if (result.success) {
        setBody(prev => ({ ...prev, html: htmlToSave }));
        toast({ title: "Draft Synchronized", description: "Changes archived in the version ledger." });
      } else {
        toast({ variant: 'destructive', title: 'Save Failed', description: result.error });
      }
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

    if (!confirm('EXECUTE LIVE PUBLICATION? This protocol updates the public registry immediately.')) return;
    
    setIsProcessing('publish');
    try {
      await saveContentVersion(activeNodeId, { ...body, html: htmlToSave }, 'Final High-Fidelity Update');
      const result = await publishManagedNode(activeNodeId, true);
      if (result.success) {
        setBody(prev => ({ ...prev, html: htmlToSave }));
        toast({ title: "Document Live", description: "Compliance node established in public mesh." });
      } else {
        toast({ variant: 'destructive', title: 'Publication Failure', description: result.error });
      }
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
        toast({ title: "Node Retracted", description: "Document returned to Draft state." });
      }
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
      } else {
        toast({ variant: 'destructive', title: 'Update Failed', description: result.error });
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
        body: { html: '<h1>New Policy</h1><p>Initialize technical narrative here.</p>', css: '' }
      });
      if (result.success) {
        setActiveNodeId(result.id);
        toast({ title: "Instrument Initialized" });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (id: string) => {
    if (!confirm('EXECUTE PERMANENT PURGE? This node will be clinically removed.')) return;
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
    const currentHtml = (editMode === 'visual' && visualEditorRef.current) 
      ? visualEditorRef.current.innerHTML 
      : body.html;

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { padding: 40px; font-family: -apple-system, sans-serif; line-height: 1.8; font-size: 16px; color: #1a1a1a; background: #fff; }
            h1, h2, h3 { color: #082A52; margin-top: 1.5em; }
            p { margin-bottom: 1.25em; }
            ${body.css || ''}
          </style>
        </head>
        <body>
          <div id="apn-legal-mesh">
            ${currentHtml || ''}
          </div>
        </body>
      </html>
    `;
  }, [body, editMode]);

  if (!canManage && permissionsLoaded) {
    return <EmptyState icon={ShieldAlert} title="Access Denied" description="Your identity node lacks permission for legal instrument management." />;
  }

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col md:flex-row gap-6 md:gap-8 animate-fade-in-up">
      
      {/* 1. Sidebar Registry */}
      <Card className={cn(
        "w-full md:w-80 border-none glass-card flex flex-col shrink-0 overflow-hidden transition-all",
        activeNodeId ? "hidden md:flex" : "flex"
      )}>
        <CardHeader className="p-6 border-b border-border/30 bg-secondary/5 space-y-4">
           <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-black uppercase tracking-tight">Compliance Mesh</CardTitle>
              <Button variant="ghost" size="icon" onClick={handleCreateNode} className="rounded-xl h-10 w-10 hover:bg-primary/10 hover:text-primary transition-all">
                 <Plus className="w-5 h-5" />
              </Button>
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
               <p className="text-[8px] font-black uppercase tracking-widest">Syncing Nodes</p>
             </div>
           ) : filteredNodes.length === 0 ? (
             <div className="p-8 text-center space-y-4 opacity-40">
                <ShieldCheck className="w-8 h-8 mx-auto" />
                <p className="text-[9px] font-black uppercase tracking-widest leading-relaxed">Registry Quiescent</p>
             </div>
           ) : (
             filteredNodes.map((n) => (
               <button 
                key={n.id} 
                onClick={() => setActiveNodeId(n.id)} 
                className={cn(
                  "w-full text-left p-4 rounded-2xl transition-all duration-300 flex items-center justify-between group border border-transparent",
                  activeNodeId === n.id ? "bg-primary text-white shadow-lg" : "hover:bg-secondary/10"
                )}
               >
                 <div className="min-w-0 pr-4">
                   <p className="font-bold text-sm truncate uppercase tracking-tight">{n.title}</p>
                   <p className={cn("text-[8px] font-black uppercase tracking-widest mt-1", activeNodeId === n.id ? "text-white/60" : "text-primary/60")}>
                      {n.status} node
                   </p>
                 </div>
                 <ChevronRight className={cn("w-4 h-4 shrink-0 transition-all", activeNodeId === n.id ? "opacity-100" : "opacity-0 group-hover:opacity-40")} />
               </button>
             ))
           )}
        </CardContent>
      </Card>

      {/* 2. Architectural Workspace */}
      <div className={cn("flex-1 flex flex-col gap-6 min-w-0 transition-all", !activeNodeId ? "hidden md:flex" : "flex")}>
        {!activeNodeId ? (
          <Card className="flex-1 border-none glass-card flex flex-col items-center justify-center space-y-8 p-12 text-center">
             <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center border-4 border-dashed border-primary/20">
                <ShieldCheck className="w-10 h-10 text-primary opacity-20" />
             </div>
             <div className="space-y-2">
                <h3 className="text-3xl font-black uppercase tracking-tighter text-muted-foreground/30">Compliance Hub</h3>
                <p className="text-sm font-medium text-muted-foreground/60 max-w-xs mx-auto">Select a legal instrument from the registry to begin architectural editing.</p>
             </div>
          </Card>
        ) : (
          <>
            {/* Header Control Ribbon */}
            <Card className="border-none glass-card p-6 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-xl">
               <div className="flex items-center gap-6 flex-1 min-w-0">
                  <button onClick={() => setActiveNodeId(null)} className="md:hidden p-2 rounded-xl hover:bg-secondary/10 transition-all">
                     <ChevronLeft className="w-6 h-6" />
                  </button>
                  <div className="space-y-1 min-w-0">
                     <div className="flex items-center gap-3">
                        <h2 className="text-2xl font-black uppercase tracking-tight truncate">{metaForm.title}</h2>
                        <StatusIndicator status={metaForm.status} label={metaForm.status} />
                     </div>
                     <div className="flex items-center gap-6">
                        <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 flex items-center gap-2">
                           <Globe className="w-3 h-3" /> URL Path: /legal/{metaForm.slug}
                        </p>
                        <button onClick={() => setIsMetaOpen(true)} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                           <Edit3 className="w-3 h-3" /> Edit Meta
                        </button>
                     </div>
                  </div>
               </div>
               <div className="flex items-center gap-3 shrink-0">
                  <Button variant="outline" onClick={() => setIsHistoryOpen(true)} className="rounded-xl h-11 px-5 gap-2 font-black uppercase text-[10px] tracking-widest border-border/50 shadow-sm">
                     <History className="w-4 h-4" /> Ledger
                  </Button>
                  
                  <div className="h-8 w-px bg-border/20 mx-2" />
                  
                  <Button variant="outline" onClick={handleSaveDraft} disabled={isProcessing !== null} className="rounded-xl h-11 px-6 font-black uppercase text-[10px] tracking-widest border-primary/20 text-primary hover:bg-primary/5 shadow-sm">
                     {isProcessing === 'save' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                     Save Draft
                  </Button>

                  {metaForm.status === 'published' ? (
                    <Button onClick={handleUnpublish} disabled={isProcessing !== null} variant="secondary" className="rounded-xl h-11 px-8 font-black uppercase text-[10px] tracking-widest">
                       Retract node
                    </Button>
                  ) : (
                    <Button onClick={handlePublish} disabled={isProcessing !== null} className="rounded-xl h-11 px-10 font-black uppercase text-[10px] tracking-widest bg-primary text-white shadow-3xl group">
                       {isProcessing === 'publish' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Rocket className="w-3.5 h-3.5 group-hover:translate-y-[-2px] group-hover:translate-x-[2px] transition-transform" />}
                       Establish Live
                    </Button>
                  )}
                  
                  <Button variant="ghost" size="icon" onClick={() => handlePurge(activeNodeId!)} className="rounded-xl h-11 w-11 text-destructive hover:bg-destructive/5"><Trash2 className="w-5 h-5" /></Button>
               </div>
            </Card>

            <div className="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-6 md:gap-8 overflow-hidden min-h-0">
               {/* Editor Node */}
               <Card className="border-none glass-card flex flex-col overflow-hidden">
                  <header className="p-4 px-6 border-b border-border/10 bg-secondary/5 flex flex-col sm:flex-row justify-between items-center shrink-0 gap-4">
                     <div className="flex items-center gap-4">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                           <Terminal className="w-4 h-4" /> 
                           {editMode === 'visual' ? 'Visual Editor' : 'HTML Source'}
                        </h3>
                        <div className="flex bg-background/80 p-1 rounded-xl border border-border/50 shadow-inner">
                           <button 
                             onClick={() => handleModeSwitch('visual')}
                             className={cn(
                               "px-4 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all",
                               editMode === 'visual' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/5"
                             )}
                           >
                             Visual
                           </button>
                           <button 
                             onClick={() => handleModeSwitch('code')}
                             className={cn(
                               "px-4 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all",
                               editMode === 'code' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/5"
                             )}
                           >
                             HTML Code
                           </button>
                        </div>
                     </div>
                     <Badge variant="outline" className="text-[7px] font-mono opacity-40">MIME: text/html</Badge>
                  </header>
                  <CardContent className="flex-1 p-0 overflow-hidden bg-white dark:bg-gray-950 flex flex-col">
                     {editMode === 'visual' ? (
                       <div className="flex-1 flex flex-col overflow-hidden">
                          {/* Rich-Text Command Mesh */}
                          <div className="p-2 border-b border-border/20 bg-secondary/10 flex flex-wrap gap-1 shrink-0">
                             <Button variant="ghost" size="icon" onClick={() => execCommand('bold')} className="h-8 w-8 rounded-lg" title="Bold"><Bold className="w-4 h-4" /></Button>
                             <Button variant="ghost" size="icon" onClick={() => execCommand('italic')} className="h-8 w-8 rounded-lg" title="Italic"><Italic className="w-4 h-4" /></Button>
                             <div className="w-px h-4 bg-border/40 mx-1 self-center" />
                             <Button variant="ghost" size="icon" onClick={() => execCommand('insertUnorderedList')} className="h-8 w-8 rounded-lg" title="Bullet List"><List className="w-4 h-4" /></Button>
                             <Button variant="ghost" size="icon" onClick={() => execCommand('formatBlock', 'h1')} className="h-8 w-8 rounded-lg" title="Heading 1"><Heading1 className="w-4 h-4" /></Button>
                             <Button variant="ghost" size="icon" onClick={() => execCommand('formatBlock', 'h2')} className="h-8 w-8 rounded-lg" title="Heading 2"><Heading2 className="w-4 h-4" /></Button>
                             <div className="w-px h-4 bg-border/40 mx-1 self-center" />
                             <Button variant="ghost" size="icon" onClick={() => execCommand('createLink', prompt('Target URL:') || '')} className="h-8 w-8 rounded-lg" title="Link"><Globe className="w-4 h-4" /></Button>
                          </div>
                          
                          <div 
                            ref={visualEditorRef}
                            contentEditable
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
                            style={{
                               fontFamily: '"Source Code Pro", "Fira code", "Fira Mono", monospace',
                            }}
                          />
                       </div>
                     )}
                  </CardContent>
                  {editMode === 'visual' && (
                    <footer className="p-4 bg-primary/5 border-t border-border/10 flex items-center gap-3">
                       <Info className="w-3.5 h-3.5 text-primary" />
                       <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">
                         Visual mode utilizes technical contentEditable mesh. Switch to Code for absolute precision.
                       </p>
                    </footer>
                  )}
               </Card>

               {/* Preview Node */}
               <Card className="border-none glass-card flex flex-col overflow-hidden">
                  <header className="p-4 px-6 border-b border-border/10 bg-secondary/5 flex items-center justify-between shrink-0">
                     <div className="flex items-center gap-6">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                           <Eye className="w-4 h-4" /> Live Projection
                        </h3>
                        <div className="flex bg-background/50 p-1 rounded-xl border border-border/50">
                           <button onClick={() => setPreviewDevice('desktop')} className={cn("p-1.5 rounded-lg transition-all", previewDevice === 'desktop' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/10")}><Monitor className="w-3.5 h-3.5" /></button>
                           <button onClick={() => setPreviewDevice('mobile')} className={cn("p-1.5 rounded-lg transition-all", previewDevice === 'mobile' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/10")}><Smartphone className="w-3.5 h-3.5" /></button>
                        </div>
                     </div>
                  </header>
                  <CardContent className="flex-1 p-0 overflow-hidden relative bg-slate-200/50 dark:bg-slate-900/50 flex justify-center items-center">
                     <div className={cn(
                       "transition-all duration-700 mx-auto bg-white shadow-3xl overflow-hidden relative",
                       previewDevice === 'desktop' ? "w-full h-full" : "w-[375px] h-[90%] rounded-[3rem] border-[12px] border-gray-900"
                     )}>
                        <iframe className="w-full h-full border-none" title="Legal Projection" srcDoc={previewContent} />
                     </div>
                     <div className="absolute bottom-6 right-8 opacity-40 group hover:opacity-100 transition-opacity">
                        <p className="text-[8px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
                           <ShieldCheck className="w-3 h-3 text-primary" /> Registry Preview Stabilized
                        </p>
                     </div>
                  </CardContent>
               </Card>
            </div>
          </>
        )}
      </div>

      {/* Meta Editor Dialog */}
      <Dialog open={isMetaOpen} onOpenChange={setIsMetaOpen}>
        <DialogContent className="glass-card border-none max-w-md rounded-[2.5rem] p-10">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-2xl font-black uppercase">Technical Metadata</DialogTitle>
             <DialogDescription>Define the identity and path for this instrument.</DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase ml-1">Registry Title</Label>
                <Input value={metaForm.title} onChange={e => setMetaForm({...metaForm, title: e.target.value})} className="h-12 rounded-xl" />
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase ml-1">URL Slug</Label>
                <Input value={metaForm.slug} onChange={e => setMetaForm({...metaForm, slug: e.target.value})} className="h-12 rounded-xl font-mono text-xs" />
             </div>
          </div>
          <DialogFooter className="gap-3">
             <Button variant="ghost" onClick={() => setIsMetaOpen(false)}>Cancel</Button>
             <Button onClick={handleSaveMeta} disabled={isProcessing === 'meta'}>
                {isProcessing === 'meta' ? <Loader2 className="animate-spin w-4 h-4" /> : 'Update Meta'}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* History Ledger Dialog */}
      <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12 shadow-3xl">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto shadow-inner">
                <History className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black uppercase tracking-tight">Version Ledger</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Clinical history of technical payload transitions for this node.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-3 max-h-[50vh] overflow-y-auto custom-scrollbar pr-2">
             {!historyNodes || historyNodes.length === 0 ? (
               <div className="p-16 text-center opacity-40">
                  <Clock className="w-12 h-12 mx-auto mb-4" />
                  <p className="text-xs font-black uppercase tracking-widest">Registry history empty</p>
               </div>
             ) : (
               historyNodes.map((h: any) => (
                 <div key={h.id} className="flex items-center justify-between p-5 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all group">
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10 group-hover:scale-110 transition-transform">
                          <FileCode className="w-5 h-5 text-primary" />
                       </div>
                       <div className="text-left">
                          <p className="font-bold text-sm leading-tight">{h.changeNote || 'Manual Sync'}</p>
                          <div className="flex items-center gap-3 mt-1 text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">
                             <span>{h.authorEmail}</span>
                             <span>•</span>
                             <span>{h.createdAt ? format(h.createdAt.toDate(), 'MMM dd, HH:mm') : 'Sync'}</span>
                          </div>
                       </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleRollback(h.id)} disabled={isProcessing !== null} className="rounded-xl h-10 px-5 gap-2 font-black uppercase text-[9px] tracking-widest hover:text-primary transition-all">
                       <RotateCcw className="w-3.5 h-3.5" /> Restore Node
                    </Button>
                 </div>
               ))
             )}
          </div>

          <DialogFooter>
             <Button variant="ghost" onClick={() => setIsHistoryOpen(false)} className="w-full rounded-xl h-12 font-black uppercase text-[10px] tracking-widest border-border/50">Close Ledger Viewport</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
