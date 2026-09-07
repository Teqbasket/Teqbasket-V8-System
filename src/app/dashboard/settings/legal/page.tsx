'use client';

import React, { useState, useMemo, useEffect } from 'react';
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
  Cpu
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-css';
import 'prismjs/themes/prism-tomorrow.css';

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
import { initializeLegalUpdateCampaign } from '@/app/actions/newsletter-campaigns';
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

/**
 * APN Legal Center - FINAL QA STABILIZED
 * Manage legal documents and notifications with simplified language.
 */
export default function LegalSettingsPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isNotifyDialogOpen, setIsNotifyDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [body, setBody] = useState({ html: '', css: '' });
  const [metaForm, setMetaForm] = useState({ title: '', slug: '' });

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);

  // 1. Handshake: Fetch all Legal Documents
  const { data: legalNodes, loading: loadingNodes } = useQueryMesh<any>(
    'managed_content',
    [where('category', '==', 'LEGAL')],
    50,
    permissionsLoaded && canManage
  );

  const activeNode = useMemo(() => 
    legalNodes.find(n => n.id === activeNodeId), 
    [legalNodes, activeNodeId]
  );

  // 2. Load History for Active Document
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
        slug: activeNode.slug || ''
      });
    }
  }, [activeNode]);

  const handleSaveDraft = async () => {
    if (!user || !activeNodeId) return;
    setIsProcessing('save');
    try {
      const result = await saveContentVersion(activeNodeId, body, 'Update');
      if (result.success) {
        toast({ title: "Draft Saved", description: "Document version archived." });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePublish = async () => {
    if (!user || !activeNodeId) return;
    if (!confirm('Go live? This will update the public website immediately.')) return;
    
    setIsProcessing('publish');
    try {
      await saveContentVersion(activeNodeId, body, 'Final Release');
      const result = await publishManagedNode(activeNodeId, true);
      if (result.success) {
        toast({ 
          title: "Document Live", 
          description: "Changes are now visible to the public.",
          action: (
            <Button size="sm" onClick={() => setIsNotifyDialogOpen(true)} className="h-8 rounded-lg font-black text-[9px] uppercase tracking-widest bg-primary text-white ml-auto">
               Send Update
            </Button>
          )
        });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleInitializeNotification = async () => {
    if (!user || !activeNode) return;
    setIsProcessing('notify_init');
    try {
      const result = await initializeLegalUpdateCampaign(user.uid, activeNode);
      if (result.success) {
        toast({ title: "Campaign Ready", description: "Email draft created in Campaign Hub." });
        setIsNotifyDialogOpen(false);
        const url = `/dashboard/mail/newsletter/campaigns?q=${encodeURIComponent(result.id)}`;
        window.location.href = url;
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleRollback = async (versionId: string) => {
    if (!activeNodeId) return;
    setIsProcessing('rollback');
    try {
      const result = await rollbackNode(activeNodeId, versionId);
      if (result.success) {
        toast({ title: "Rollback Complete" });
        setIsHistoryOpen(false);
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
        title: 'New Legal Document',
        slug: 'new-legal-doc-' + Date.now(),
        category: 'LEGAL',
        status: 'draft',
        body: { html: '<h1>New Policy</h1><p>Edit content here.</p>', css: '' }
      });
      if (result.success) {
        setActiveNodeId(result.id);
        toast({ title: "Document Created" });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const filteredNodes = useMemo(() => {
    if (!searchQuery) return legalNodes;
    return legalNodes.filter(n => n.title.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [legalNodes, searchQuery]);

  const previewContent = useMemo(() => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { 
              margin: 0; 
              padding: 40px; 
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; 
              color: #1a1a1a; 
              background: transparent; 
              line-height: 1.8;
              font-size: 16px;
            }
            h1, h2, h3 { color: #082A52; margin-top: 2em; letter-spacing: -0.02em; }
            p { margin-bottom: 1.5em; color: #444; }
            @media (prefers-color-scheme: dark) {
              body { color: #e2e8f0; }
              h1, h2, h3 { color: #38bdf8; }
              p { color: #94a3b8; }
            }
            ${body.css || ''}
          </style>
        </head>
        <body>
          <div id="apn-legal-mesh">
            ${body.html || ''}
          </div>
        </body>
      </html>
    `;
  }, [body]);

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col md:flex-row gap-8 animate-fade-in-up">
      
      {/* 1. Sidebar: Legal Center */}
      <Card className={cn(
        "w-full md:w-80 border-none glass-card flex flex-col shrink-0 overflow-hidden transition-all",
        activeNodeId ? "hidden xl:flex" : "flex"
      )}>
        <CardHeader className="p-6 border-b border-border/30 bg-secondary/5 space-y-4">
           <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-black tracking-tight">Legal Documents</CardTitle>
              <Button variant="ghost" size="icon" onClick={handleCreateNode} className="rounded-xl h-10 w-10">
                 <Plus className="w-5 h-5" />
              </Button>
           </div>
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input 
                placeholder="Search List..." 
                className="pl-9 h-10 text-xs rounded-xl"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
           </div>
        </CardHeader>
        <CardContent className="flex-1 p-3 space-y-1 overflow-y-auto custom-scrollbar">
           {loadingNodes ? (
             <div className="p-12 text-center opacity-40"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></div>
           ) : filteredNodes.length === 0 ? (
             <p className="p-8 text-center text-[10px] font-black uppercase text-muted-foreground opacity-40">No documents found.</p>
           ) : filteredNodes.map((n) => (
             <button
              key={n.id}
              onClick={() => setActiveNodeId(n.id)}
              className={cn(
                "w-full text-left p-4 rounded-2xl transition-all flex items-center justify-between group",
                activeNodeId === n.id ? "bg-primary text-primary-foreground shadow-lg" : "hover:bg-secondary/10"
              )}
             >
               <div className="flex items-center gap-4 min-w-0">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border",
                    activeNodeId === n.id ? "bg-white/20 border-white/20" : "bg-primary/5 border-primary/10"
                  )}>
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">{n.title}</p>
                    <StatusIndicator status={n.status} label={n.status} showDot={false} className={cn("mt-1 text-[7px] h-4", activeNodeId === n.id ? "bg-white/20 text-white" : "")} />
                  </div>
               </div>
               <ChevronRight className={cn("w-4 h-4 opacity-0 group-hover:opacity-100 transition-all", activeNodeId === n.id && "opacity-100 text-white")} />
             </button>
           ))}
        </CardContent>
      </Card>

      {/* 2. Main Workspace */}
      <div className={cn(
        "flex-1 flex flex-col gap-6 min-w-0",
        !activeNodeId ? "hidden xl:flex" : "flex"
      )}>
        {!activeNodeId ? (
          <Card className="flex-1 border-none glass-card flex flex-col items-center justify-center space-y-6 opacity-40 p-12 text-center">
             <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center border border-primary/20">
                <ShieldCheck className="w-12 h-12 text-primary" />
             </div>
             <div className="space-y-2">
                <p className="text-xl font-black uppercase tracking-widest leading-none">Select Legal Document</p>
                <p className="text-sm font-medium">Choose a document to edit.</p>
             </div>
          </Card>
        ) : (
          <>
            <Card className="border-none glass-card p-4 md:p-6 flex flex-row items-center justify-between shadow-xl">
               <div className="flex items-center gap-6 flex-1 min-w-0">
                  <button onClick={() => setActiveNodeId(null)} className="p-2 rounded-xl hover:bg-secondary/10 transition-all group xl:hidden">
                     <ChevronLeft className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-all" />
                  </button>
                  <div className="space-y-1 min-w-0">
                     <div className="flex items-center gap-3">
                        <h2 className="text-2xl font-black tracking-tight truncate">{activeNode?.title}</h2>
                        <Badge variant="outline" className="font-mono text-[8px] opacity-60 uppercase">{activeNode?.displayId}</Badge>
                     </div>
                     <div className="flex items-center gap-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                        <span className="flex items-center gap-1.5"><History className="w-3.5 h-3.5" /> Version {activeNode?.version || 1}.0</span>
                        <span>•</span>
                        <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Updated {activeNode?.updatedAt ? format(activeNode.updatedAt.toDate(), 'HH:mm') : 'Recently'}</span>
                     </div>
                  </div>
               </div>
               <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setIsHistoryOpen(true)} className="rounded-xl h-11 px-4 gap-2 font-black uppercase text-[10px] tracking-widest">
                     <History className="w-4 h-4" /> History
                  </Button>
                  <Button variant="secondary" onClick={handleSaveDraft} disabled={isProcessing !== null} className="rounded-xl h-11 px-6 gap-2 font-black uppercase text-[10px] tracking-widest shadow-xl">
                     {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                     Save Draft
                  </Button>
                  <Button onClick={handlePublish} disabled={isProcessing !== null} className="rounded-xl h-11 px-8 gap-2 font-black uppercase text-[10px] tracking-widest shadow-2xl bg-primary text-white">
                     {isProcessing === 'publish' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                     Publish to Website
                  </Button>
               </div>
            </Card>

            <div className="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-8 overflow-hidden min-h-0">
               <Card className="border-none glass-card flex flex-col overflow-hidden shadow-2xl">
                  <header className="p-6 border-b border-border/30 bg-secondary/5 flex items-center justify-between">
                     <h3 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                        <FileCode className="w-4 h-4" /> Content (HTML)
                     </h3>
                     <Badge variant="outline" className="text-[7px] font-mono opacity-40">Clean Mesh Protocol Active</Badge>
                  </header>
                  <CardContent className="flex-1 p-0 flex flex-col overflow-hidden bg-gray-950">
                     <div className="flex-1 overflow-y-auto custom-scrollbar p-10 min-h-0">
                        <Editor
                          value={body.html}
                          onValueChange={code => setBody(prev => ({ ...prev, html: code }))}
                          highlight={code => highlight(code, languages.markup, 'markup')}
                          padding={0}
                          className="font-mono text-sm leading-relaxed text-gray-300 focus:outline-none"
                          textareaClassName="focus:outline-none"
                          style={{
                             fontFamily: '"Source Code Pro", "Fira code", "Fira Mono", monospace',
                             minHeight: '100%'
                          }}
                        />
                     </div>
                  </CardContent>
               </Card>

               <Card className="border-none glass-card flex flex-col overflow-hidden shadow-2xl">
                  <header className="p-4 px-6 border-b border-border/30 flex items-center justify-between bg-secondary/5">
                     <div className="flex items-center gap-6">
                        <h3 className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                           <Eye className="w-4 h-4 text-primary" /> Live Preview
                        </h3>
                        <div className="flex bg-background/80 p-1 rounded-xl border border-border/50">
                           <button onClick={() => setPreviewDevice('desktop')} className={cn("p-1.5 rounded-lg transition-all", previewDevice === 'desktop' ? "bg-primary text-white" : "text-muted-foreground")}><Monitor className="w-3.5 h-3.5" /></button>
                           <button onClick={() => setPreviewDevice('mobile')} className={cn("p-1.5 rounded-lg transition-all", previewDevice === 'mobile' ? "bg-primary text-white" : "text-muted-foreground")}><Smartphone className="w-3.5 h-3.5" /></button>
                        </div>
                     </div>
                  </header>
                  <CardContent className="flex-1 p-0 flex flex-col bg-slate-200/50 dark:bg-slate-900/50 relative items-center justify-center overflow-hidden">
                     <div className={cn(
                       "transition-all duration-700 mx-auto bg-white shadow-3xl overflow-hidden relative",
                       previewDevice === 'desktop' ? "w-full h-full" : "w-[375px] h-[667px] my-10 rounded-[3rem] border-[12px] border-gray-900"
                     )}>
                        <iframe 
                          className="w-full h-full border-none"
                          title="Legal Preview"
                          srcDoc={previewContent}
                        />
                     </div>
                  </CardContent>
               </Card>
            </div>
          </>
        )}
      </div>

      <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <History className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center">Version History</DialogTitle>
             <DialogDescription className="text-center">List of previous changes for this document.</DialogDescription>
          </DialogHeader>
          <div className="py-8 space-y-3 max-h-[50vh] overflow-y-auto custom-scrollbar pr-2">
             {!historyNodes || historyNodes.length === 0 ? (
               <p className="p-8 text-center text-xs font-black uppercase opacity-40">No history found.</p>
             ) : (
               historyNodes.map((h: any) => (
                 <div key={h.id} className="flex items-center justify-between p-5 bg-secondary/10 rounded-2xl border border-transparent hover:border-primary/20 transition-all group">
                    <div className="flex items-center gap-4">
                       <FileSearch className="w-5 h-5 text-primary/40" />
                       <div>
                          <p className="font-bold text-sm">{h.changeNote || 'Document Update'}</p>
                          <p className="text-[9px] font-black uppercase opacity-60">{h.authorEmail} • {format(h.createdAt.toDate(), 'MMM dd, HH:mm')}</p>
                       </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleRollback(h.id)} disabled={isProcessing !== null} className="rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest hover:text-primary">
                       <RotateCcw className="w-3.5 h-3.5" /> Restore
                    </Button>
                 </div>
               ))
             )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isNotifyDialogOpen} onOpenChange={setIsNotifyDialogOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <Bell className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight">Send Notification?</DialogTitle>
             <DialogDescription>Initialize an email update for your contacts about this change?</DialogDescription>
          </DialogHeader>
          <div className="py-8 space-y-6">
             <p className="text-sm font-medium text-muted-foreground text-center">
                This will create a draft campaign. You can then review and send it from the Campaign Hub.
             </p>
          </div>
          <DialogFooter className="gap-3">
             <Button variant="ghost" onClick={() => setIsNotifyDialogOpen(false)} disabled={isProcessing !== null} className="flex-1">Cancel</Button>
             <Button onClick={handleInitializeNotification} disabled={isProcessing !== null} className="flex-1 shadow-2xl">
                {isProcessing === 'notify_init' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                Create Campaign
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="pt-20 text-center space-y-4 opacity-30">
        <div className="flex items-center justify-center gap-6">
          <div className="h-[1px] w-24 bg-border" />
          <Cpu className="w-4 h-4" />
          <div className="h-[1px] w-24 bg-border" />
        </div>
      </div>
    </div>
  );
}
