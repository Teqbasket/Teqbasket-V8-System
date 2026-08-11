
'use client';

import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  FileSignature, 
  Receipt, 
  Search, 
  Plus, 
  Filter, 
  Download, 
  ExternalLink, 
  Trash2, 
  Loader2, 
  MoreVertical,
  Paperclip,
  ShieldCheck,
  Briefcase,
  History,
  FileCheck,
  FileSearch,
  ChevronRight,
  Monitor,
  Layout,
  Layers,
  Zap,
  Tag,
  CreditCard,
  Target
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { db } from '@/core/firebase/client';
import { collection, addDoc, serverTimestamp, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { generateAPNId } from '@/lib/id-generator';

const DOCUMENT_CATEGORIES = [
  { id: 'AGREEMENT', label: 'Agreements', icon: FileSignature },
  { id: 'INVOICE', label: 'Invoices', icon: FileText },
  { id: 'RECEIPT', label: 'Receipts', icon: Receipt },
  { id: 'PROJECT_REPORT', label: 'Project Reports', icon: Layout },
  { id: 'COMPLETION_REPORT', label: 'Completion Reports', icon: FileCheck },
  { id: 'BLUEPRINT', label: 'Blueprints', icon: Target },
  { id: 'ASSET', label: 'Assets', icon: Paperclip },
  { id: 'OTHER', label: 'Other', icon: FileSearch },
];

export default function DocumentCenter() {
  const [activeTab, setActiveTab] = useState('AGREEMENT');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const { user } = useUser();
  const { profile, hasPermission } = usePermissions();
  const { toast } = useToast();

  const isClient = profile?.roles?.includes('CLIENT');

  // Multi-Source Data Mesh
  const { data: agreements, loading: loadingAgreements } = useQueryMesh<any>('agreements');
  const { data: invoices, loading: loadingInvoices } = useQueryMesh<any>('invoices');
  const { data: media, loading: loadingMedia } = useQueryMesh<any>('media');
  const { data: customDocs, loading: loadingDocs } = useQueryMesh<any>('documents');
  const { data: projects } = useQueryMesh<any>('projects');
  const { data: clients } = useQueryMesh<any>('clients');

  // Form State
  const [form, setForm] = useState({
    title: '',
    category: 'OTHER',
    url: '',
    projectId: '',
    clientId: '',
    tags: ''
  });

  const isLoading = loadingAgreements || loadingInvoices || loadingMedia || loadingDocs;

  // Strategic Aggregator Mesh
  const aggregatedDocuments = useMemo(() => {
    let list: any[] = [];

    // 1. Process Agreements
    agreements.forEach(a => list.push({
      id: a.id,
      displayId: a.displayId,
      title: a.title,
      category: 'AGREEMENT',
      url: `/dashboard/agreements/${a.id}`,
      type: 'Registry Node',
      size: '-',
      date: a.createdAt?.toDate(),
      clientId: a.clientId,
      projectId: a.projectId,
      status: a.status
    }));

    // 2. Process Invoices & Receipts
    invoices.forEach(i => {
      const isReceipt = i.status === 'PAID';
      list.push({
        id: i.id,
        displayId: i.displayId,
        title: `Invoice ${i.displayId}`,
        category: isReceipt ? 'RECEIPT' : 'INVOICE',
        url: `/dashboard/finances/invoices/${i.id}`,
        type: 'Registry Node',
        size: '-',
        date: i.createdAt?.toDate(),
        clientId: i.clientId,
        projectId: i.projectId,
        status: i.status
      });
    });

    // 3. Process Assets (Media Mesh)
    media.forEach(m => list.push({
      id: m.id,
      displayId: 'ASSET',
      title: m.fileName,
      category: 'ASSET',
      url: m.url,
      type: m.mimeType?.split('/')[1]?.toUpperCase() || 'FILE',
      size: `${Math.round(m.size / 1024)} KB`,
      date: m.createdAt?.toDate(),
      clientId: '', // Media is generally internal but can be project linked
      projectId: '',
      status: 'STABILIZED'
    }));

    // 4. Process Custom Documents
    customDocs.forEach(d => list.push({
      ...d,
      date: d.createdAt?.toDate()
    }));

    // 5. Apply Identity Constriction
    if (isClient) {
      list = list.filter(doc => doc.clientId === user?.uid || doc.clientId === profile?.id);
    }

    // 6. Search Filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(doc => 
        doc.title.toLowerCase().includes(q) || 
        doc.displayId?.toLowerCase().includes(q)
      );
    }

    return list;
  }, [agreements, invoices, media, customDocs, isClient, user, profile, searchQuery]);

  const filteredByTab = aggregatedDocuments.filter(doc => doc.category === activeTab);

  const handleUpload = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const serial = Math.floor(Math.random() * 1000000);
      const displayId = generateAPNId('DOC', serial);
      
      const payload = {
        ...form,
        displayId,
        uploadedBy: user.uid,
        tags: form.tags.split(',').map(t => t.trim()),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isDeleted: false
      };

      await addDoc(collection(db, 'documents'), payload);
      toast({ title: "Document Synchronized", description: "Technical artifact propagated to registry." });
      setIsUploadDialogOpen(false);
      setForm({ title: '', category: 'OTHER', url: '', projectId: '', clientId: '', tags: '' });
    } finally {
      setIsProcessing(false);
    }
  };

  const formatSize = (size: any) => {
    if (size === '-') return '-';
    return size;
  };

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Document Center
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Unified command node for clinical legal instruments, reports, and production blueprints.
          </p>
        </div>
        {!isClient && (
          <Button onClick={() => setIsUploadDialogOpen(true)} className="gap-2 shadow-2xl shadow-primary/20">
            <Plus className="w-5 h-5" /> Initialize Artifact
          </Button>
        )}
      </div>

      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search documents by ID or Title..." 
            className="pl-12 h-12"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-4">
          <Button variant="outline" className="rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest border-border/50">
            <Filter className="w-4 h-4" /> Filter Mesh
          </Button>
        </div>
      </div>

      <Tabs defaultValue="AGREEMENT" value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
          {DOCUMENT_CATEGORIES.map(cat => (
            <TabsTrigger 
              key={cat.id} 
              value={cat.id} 
              className="px-6 py-3 rounded-[1.5rem] data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xl font-bold transition-all gap-2"
            >
              <cat.icon className="w-4 h-4" /> {cat.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeTab} className="animate-fade-in-up">
          {isLoading ? (
            <div className="flex items-center justify-center p-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
          ) : filteredByTab.length === 0 ? (
            <EmptyState 
              icon={DOCUMENT_CATEGORIES.find(c => c.id === activeTab)?.icon || FileText} 
              title={`${DOCUMENT_CATEGORIES.find(c => c.id === activeTab)?.label} Registry Empty`} 
              description={`No document nodes have been synchronized for the current category.`}
            />
          ) : (
            <Card className="border-none glass-card overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-secondary/5 border-b border-border/30">
                  <tr>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Artifact / Registry ID</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Technical Type</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Intensity / Size</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Propagated</th>
                    <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/20">
                  {filteredByTab.map((doc: any) => (
                    <tr key={doc.id} className="group hover:bg-secondary/10 transition-all">
                      <td className="p-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10">
                            {(() => {
                              const Icon = DOCUMENT_CATEGORIES.find(c => c.id === doc.category)?.icon || FileText;
                              return <Icon className="w-5 h-5 text-primary" />;
                            })()}
                          </div>
                          <div>
                            <p className="font-bold text-sm group-hover:text-primary transition-colors">{doc.title}</p>
                            <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mt-1">{doc.displayId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-6">
                        <Badge variant="outline" className="text-[8px] border-primary/20 text-primary/80">{doc.type || 'Registry Node'}</Badge>
                      </td>
                      <td className="p-6 text-sm font-medium opacity-60">
                        {formatSize(doc.size)}
                      </td>
                      <td className="p-6 text-sm font-medium opacity-60">
                        {doc.date ? format(doc.date, 'MMM dd, yyyy') : 'N/A'}
                      </td>
                      <td className="p-6 text-right">
                        <div className="flex justify-end gap-2">
                           <Button variant="ghost" size="icon" onClick={() => window.open(doc.url, '_blank')} className="rounded-xl h-9 w-9">
                             <ExternalLink className="w-4 h-4" />
                           </Button>
                           <DropdownMenu>
                             <DropdownMenuTrigger asChild>
                               <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9"><MoreVertical className="w-4 h-4" /></Button>
                             </DropdownMenuTrigger>
                             <DropdownMenuContent align="end" className="w-48 glass-card rounded-2xl p-2">
                               <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest px-4 py-2">Node Actions</DropdownMenuLabel>
                               <DropdownMenuItem className="rounded-xl px-4 py-2 font-bold gap-2">
                                 <Download className="w-4 h-4" /> Download Node
                               </DropdownMenuItem>
                               {!isClient && (
                                 <>
                                   <DropdownMenuSeparator className="bg-border/50" />
                                   <DropdownMenuItem className="rounded-xl px-4 py-2 font-bold gap-2 text-destructive">
                                     <Trash2 className="w-4 h-4" /> Purge Registry
                                   </DropdownMenuItem>
                                 </>
                               )}
                             </DropdownMenuContent>
                           </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Artifact Upload Dialog */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight">Artifact Propagation</DialogTitle>
            <DialogDescription className="text-lg font-medium">Inject a new technical document node into the global mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Document Title</label>
              <Input 
                placeholder="e.g. Q4 Infrastructure Blueprint" 
                value={form.title} 
                onChange={e => setForm({...form, title: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Category</label>
                <Select value={form.category} onValueChange={v => setForm({...form, category: v})}>
                  <SelectTrigger className="rounded-2xl h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    {DOCUMENT_CATEGORIES.filter(c => !['AGREEMENT', 'INVOICE', 'RECEIPT'].includes(c.id)).map(cat => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.label}</SelectItem>
                    ))}
                    <SelectItem value="OTHER">General Artifact</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Identity Node (Client)</label>
                 <Select value={form.clientId} onValueChange={v => setForm({...form, clientId: v})}>
                    <SelectTrigger className="rounded-2xl h-11"><SelectValue placeholder="Select Client" /></SelectTrigger>
                    <SelectContent className="rounded-2xl">
                       {clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}
                    </SelectContent>
                 </Select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Node URL (Storage Hub)</label>
              <div className="relative">
                 <Paperclip className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                 <Input 
                  placeholder="https://restricted-storage.apn.com/..." 
                  className="pl-12 h-12"
                  value={form.url}
                  onChange={e => setForm({...form, url: e.target.value})}
                 />
              </div>
              <p className="text-[9px] font-bold text-muted-foreground italic ml-1">Must be an encrypted direct-access node.</p>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Production Link (Project)</label>
              <Select value={form.projectId} onValueChange={v => setForm({...form, projectId: v})}>
                 <SelectTrigger className="rounded-2xl h-11"><SelectValue placeholder="Project Association (Optional)" /></SelectTrigger>
                 <SelectContent className="rounded-2xl">
                    <SelectItem value="NONE">No Project Link</SelectItem>
                    {projects.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                 </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Discovery Tags</label>
              <Input 
                placeholder="TECHNICAL, CONFIDENTIAL, ARCHIVE" 
                value={form.tags} 
                onChange={e => setForm({...form, tags: e.target.value})}
              />
            </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsUploadDialogOpen(false)} disabled={isProcessing}>Abort</Button>
            <Button onClick={handleUpload} disabled={isProcessing || !form.title || !form.url} className="px-12 shadow-2xl">
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
              Stabilize Artifact
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

