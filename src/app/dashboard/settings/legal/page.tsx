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
import Prism from 'prismjs';

// --- PRISM GLOBAL STABILIZATION ---
if (typeof window !== 'undefined') {
  window.Prism = window.Prism || Prism;
}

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
 * APN Legal Center
 * Manage legal documents and compliance.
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
        toast({ title: "Draft Saved", description: "Changes saved to history." });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePublish = async () => {
    if (!user || !activeNodeId) return;
    if (!confirm('Publish changes? This will update the site immediately.')) return;
    
    setIsProcessing('publish');
    try {
      await saveContentVersion(activeNodeId, body, 'Live Update');
      const result = await publishManagedNode(activeNodeId, true);
      if (result.success) {
        toast({ title: "Document Live" });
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
        title: 'New Policy',
        slug: 'policy-' + Date.now(),
        category: 'LEGAL',
        status: 'draft',
        body: { html: '<h1>New Policy</h1><p>Edit here.</p>', css: '' }
      });
      if (result.success) {
        setActiveNodeId(result.id);
        toast({ title: "Policy Added" });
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
          <style>
            body { padding: 40px; font-family: sans-serif; line-height: 1.8; font-size: 16px; }
            h1 { color: #082A52; }
            ${body.css || ''}
          </style>
        </head>
        <body>
          ${body.html || ''}
        </body>
      </html>
    `;
  }, [body]);

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col md:flex-row gap-8 animate-fade-in-up">
      <Card className={cn("w-full md:w-80 border-none glass-card flex flex-col shrink-0 overflow-hidden", activeNodeId ? "hidden xl:flex" : "flex")}>
        <CardHeader className="p-6 border-b border-border/30 bg-secondary/5 space-y-4">
           <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-black">Policies</CardTitle>
              <Button variant="ghost" size="icon" onClick={handleCreateNode} className="rounded-xl h-10 w-10">
                 <Plus className="w-5 h-5" />
              </Button>
           </div>
           <Input placeholder="Search..." className="h-10 text-xs rounded-xl" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </CardHeader>
        <CardContent className="flex-1 p-3 overflow-y-auto">
           {loadingNodes ? (
             <div className="p-12 text-center opacity-40"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></div>
           ) : filteredNodes.map((n) => (
             <button key={n.id} onClick={() => setActiveNodeId(n.id)} className={cn("w-full text-left p-4 rounded-2xl mb-1 transition-all flex items-center justify-between", activeNodeId === n.id ? "bg-primary text-white" : "hover:bg-secondary/10")}>
               <span className="font-bold text-sm truncate">{n.title}</span>
               <ChevronRight className="w-4 h-4" />
             </button>
           ))}
        </CardContent>
      </Card>

      <div className={cn("flex-1 flex flex-col gap-6", !activeNodeId ? "hidden xl:flex" : "flex")}>
        {!activeNodeId ? (
          <EmptyState icon={ShieldCheck} title="Select a Document" description="Choose a policy to edit from the list." />
        ) : (
          <>
            <Card className="border-none glass-card p-4 md:p-6 flex flex-row items-center justify-between">
               <div className="space-y-1">
                  <h2 className="text-2xl font-black">{activeNode?.title}</h2>
                  <p className="text-[10px] font-black uppercase text-muted-foreground">Version {activeNode?.version || 1}.0</p>
               </div>
               <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setIsHistoryOpen(true)} className="h-11 px-4 font-black uppercase text-[10px]">History</Button>
                  <Button variant="secondary" onClick={handleSaveDraft} disabled={isProcessing !== null} className="h-11 px-6 font-black uppercase text-[10px]">Save Draft</Button>
                  <Button onClick={handlePublish} disabled={isProcessing !== null} className="h-11 px-8 font-black uppercase text-[10px] bg-primary text-white">Publish</Button>
               </div>
            </Card>

            <div className="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-8 overflow-hidden">
               <Card className="border-none glass-card flex flex-col overflow-hidden">
                  <header className="p-6 border-b bg-secondary/5"><h3 className="text-[10px] font-black uppercase text-primary">Content (HTML)</h3></header>
                  <CardContent className="flex-1 p-0 overflow-hidden bg-gray-950">
                     <div className="h-full overflow-y-auto p-8">
                        <Editor
                          value={body.html}
                          onValueChange={code => setBody(prev => ({ ...prev, html: code }))}
                          highlight={code => Prism.highlight(code, Prism.languages.markup, 'markup')}
                          padding={0}
                          className="font-mono text-sm leading-relaxed text-gray-300"
                        />
                     </div>
                  </CardContent>
               </Card>

               <Card className="border-none glass-card flex flex-col overflow-hidden">
                  <header className="p-4 px-6 border-b bg-secondary/5 flex justify-between items-center"><h3 className="text-[10px] font-black uppercase text-primary">Preview</h3></header>
                  <CardContent className="flex-1 p-0 overflow-hidden relative">
                     <iframe className="w-full h-full border-none bg-white" title="Legal Preview" srcDoc={previewContent} />
                  </CardContent>
               </Card>
            </div>
          </>
        )}
      </div>

      <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black text-center">History</DialogTitle>
          </DialogHeader>
          <div className="py-8 space-y-3 max-h-[50vh] overflow-y-auto pr-2">
             {!historyNodes || historyNodes.length === 0 ? (
               <p className="p-8 text-center text-xs opacity-40">No history found.</p>
             ) : (
               historyNodes.map((h: any) => (
                 <div key={h.id} className="flex items-center justify-between p-5 bg-secondary/10 rounded-2xl">
                    <div>
                       <p className="font-bold text-sm">{h.changeNote || 'Update'}</p>
                       <p className="text-[9px] opacity-60 uppercase">{h.authorEmail} • {format(h.createdAt.toDate(), 'MMM dd, HH:mm')}</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleRollback(h.id)} className="text-[9px] font-black uppercase">Restore</Button>
                 </div>
               ))
             )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}