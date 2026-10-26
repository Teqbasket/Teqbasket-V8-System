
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
  Target,
  Save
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
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { db } from '@/core/firebase/client';
import { collection, addDoc, serverTimestamp, where } from 'firebase/firestore';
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
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  const isClient = profile?.roles?.includes('CLIENT');
  const isStaffMember = profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- IDENTITY ISOLATION MESH ---
  // Apply clientId constraints for non-staff nodes to satisfy Firestore security rules
  const clientConstraints = useMemo(() => {
    if (!user || !permissionsLoaded) return [where('isDeleted', '==', true)]; 
    return !isStaffMember ? [where('clientId', '==', user.uid)] : [];
  }, [isStaffMember, user?.uid, permissionsLoaded]);

  // Multi-Source Data Mesh
  const { data: agreements, loading: loadingAgreements } = useQueryMesh<any>('agreements', clientConstraints, 100, permissionsLoaded);
  const { data: invoices, loading: loadingInvoices } = useQueryMesh<any>('invoices', clientConstraints, 100, permissionsLoaded);
  const { data: media, loading: loadingMedia } = useQueryMesh<any>('media', [], 100, permissionsLoaded && isStaffMember);
  const { data: customDocs, loading: loadingDocs } = useQueryMesh<any>('documents', clientConstraints, 100, permissionsLoaded);
  
  const { data: projects } = useQueryMesh<any>('projects', clientConstraints, 100, permissionsLoaded);
  const { data: clients } = useQueryMesh<any>('clients', [], 100, permissionsLoaded && isStaffMember);

  // Form State
  const [form, setForm] = useState({
    title: '',
    category: 'OTHER',
    url: '',
    projectId: '',
    clientId: '',
    tags: ''
  });

  const isLoading = !permissionsLoaded || loadingAgreements || loadingInvoices || (loadingMedia && isStaffMember) || loadingDocs;

  // Strategic Aggregator Mesh
  const aggregatedDocuments = useMemo(() => {
    if (isLoading) return [];
    
    let list: any[] = [];

    // 1. Process Agreements
    agreements.forEach(a => list.push({
      id: a.id,
      displayId: a.displayId,
      title: a.title,
      category: 'AGREEMENT',
      url: `/dashboard/agreements/${a.id}`,
      type: 'System Document',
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
        type: 'System Document',
        size: '-',
        date: i.createdAt?.toDate(),
        clientId: i.clientId,
        projectId: i.projectId,
        status: i.status
      });
    });

    // 3. Process Assets (Media Mesh - Staff Only)
    if (isStaffMember) {
      media.forEach(m => list.push({
        id: m.id,
        displayId: 'ASSET',
        title: m.fileName,
        category: 'ASSET',
        url: m.url,
        type: m.mimeType?.split('/')[1]?.toUpperCase() || 'FILE',
        size: `${Math.round(m.size / 1024)} KB`,
        date: m.createdAt?.toDate(),
        clientId: '',
        projectId: '',
        status: 'STABILIZED'
      }));
    }

    // 4. Process Custom Documents
    customDocs.forEach(d => list.push({
      ...d,
      type: 'Technical Artifact',
      date: d.createdAt?.toDate()
    }));

    // 5. Search Filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(doc => 
        doc.title.toLowerCase().includes(q) || 
        doc.displayId?.toLowerCase().includes(q)
      );
    }

    return list;
  }, [agreements, invoices, media, customDocs, isStaffMember, user?.uid, searchQuery, isLoading]);

  const filteredByTab = aggregatedDocuments.filter(doc => doc.category === activeTab);

  const handleUpload = async () => {
    if (!user || !db) return;
    setIsProcessing(true);
    try {
      const serial = Math.floor(Math.random() * 1000000);
      const displayId = generateAPNId('DOC', serial);
      
      const payload = {
        ...form,
        displayId,
        uploadedBy: user.uid,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isDeleted: false
      };

      await addDoc(collection(db, 'documents'), payload);
      toast({ title: "Document Saved", description: "The document has been added to the registry." });
      setIsUploadDialogOpen(false);
      setForm({ title: '', category: 'OTHER', url: '', projectId: '', clientId: '', tags: '' });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Documents Center
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Access project reports, agreements, and other clinical artifacts.
          </p>
        </div>
        {!isClient && hasPermission(APN_PERMISSIONS.DOCUMENTS_CREATE) && (
          <Button onClick={() => setIsUploadDialogOpen(true)} className="gap-2 h-14 px-8 rounded-2xl shadow-2xl">
            <Plus className="w-5 h-5" /> Add Document
          </Button>
        )}
      </div>

      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search documents by ID or Title..." 
            className="pl-12 h-12 rounded-2xl bg-background/50 border-border/50"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-4">
          <Button variant="outline" className="rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest h-12 border-border/50">
            <Filter className="w-4 h-4" /> Filter Mesh
          </Button>
        </div>
      </div>

      <Tabs defaultValue="AGREEMENT" value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/40 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
          {DOCUMENT_CATEGORIES.map(cat => (
            <TabsTrigger 
              key={cat.id} 
              value={cat.id} 
              className="px-6 py-3 rounded-[1.5rem] data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xl font-bold transition-all gap-2 text-xs"
            >
              <cat.icon className="w-4 h-4" /> {cat.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeTab} className="animate-fade-in-up">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center p-24 gap-4">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Synchronizing Registry...</p>
            </div>
          ) : filteredByTab.length === 0 ? (
            <EmptyState 
              icon={DOCUMENT_CATEGORIES.find(c => c.id === activeTab)?.icon || FileText} 
              title="No Documents Resolved" 
              description={`The ${DOCUMENT_CATEGORIES.find(c => c.id === activeTab)?.label.toLowerCase()} mesh is currently quiescent.`}
            />
          ) : (
            <Card className="border-none glass-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-secondary/5 border-b border-border/30">
                    <tr>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Identity Node / ID</th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Technical Type</th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Weight</th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Stabilization</th>
                      <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/20">
                    {filteredByTab.map((doc: any) => (
                      <tr key={doc.id} className="group hover:bg-secondary/10 transition-all">
                        <td className="p-6">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10 transition-transform group-hover:scale-110">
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
                          <Badge variant="outline" className="text-[8px] border-primary/20 text-primary/80 font-black">{doc.type || 'System Artifact'}</Badge>
                        </td>
                        <td className="p-6 text-sm font-bold opacity-60 text-center">
                          {doc.size || '-'}
                        </td>
                        <td className="p-6 text-xs font-bold text-muted-foreground uppercase">
                          {doc.date ? format(doc.date, 'MMM dd, yyyy') : 'Recently'}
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
                               <DropdownMenuContent align="end" className="w-56 glass-card rounded-2xl p-2">
                                 <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest px-4 py-2">Document Ops</DropdownMenuLabel>
                                 <DropdownMenuItem className="rounded-xl px-4 py-2 font-bold gap-3 cursor-pointer">
                                   <Download className="w-4 h-4" /> Download Node
                                 </DropdownMenuItem>
                                 {!isClient && (
                                   <>
                                     <DropdownMenuSeparator className="bg-border/50" />
                                     <DropdownMenuItem className="rounded-xl px-4 py-2 font-bold gap-3 text-destructive cursor-pointer">
                                       <Trash2 className="w-4 h-4" /> Purge from Registry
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
              </div>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Add Document Dialog */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight text-center">Initialize Document</DialogTitle>
            <DialogDescription className="text-lg font-medium text-center">Orchestrate a new technical node in the registry.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Narrative Title</label>
              <Input 
                placeholder="e.g. Q4 Infrastructure Blueprint" 
                value={form.title} 
                onChange={e => setForm({...form, title: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Technical Category</label>
                <select 
                  className="flex h-12 w-full items-center justify-between rounded-2xl border-2 border-border/40 bg-secondary/20 px-6 py-2 text-sm font-bold text-foreground focus:outline-none focus:ring-4 focus:ring-primary/15 focus:border-primary/50"
                  value={form.category} 
                  onChange={e => setForm({...form, category: e.target.value})}
                >
                  {DOCUMENT_CATEGORIES.filter(c => !['AGREEMENT', 'INVOICE', 'RECEIPT'].includes(c.id)).map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.label.toUpperCase()}</option>
                  ))}
                  <option value="OTHER">OTHER</option>
                </select>
              </div>
              <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Entity Connection</label>
                 <select 
                  className="flex h-12 w-full items-center justify-between rounded-2xl border-2 border-border/40 bg-secondary/20 px-6 py-2 text-sm font-bold text-foreground focus:outline-none focus:ring-4 focus:ring-primary/15 focus:border-primary/50"
                  value={form.clientId} 
                  onChange={e => setForm({...form, clientId: e.target.value})}
                 >
                    <option value="">Select Client</option>
                    {clients.map((c: any) => <option key={c.id} value={c.id}>{c.company}</option>)}
                 </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Resource URL (Endpoint)</label>
              <div className="relative">
                 <Paperclip className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                 <Input 
                  placeholder="https://cloud.apnwebworks.ca/..." 
                  className="pl-12 h-12 rounded-xl bg-secondary/10"
                  value={form.url}
                  onChange={e => setForm({...form, url: e.target.value})}
                 />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Association (Optional)</label>
              <select 
                className="flex h-12 w-full items-center justify-between rounded-2xl border-2 border-border/40 bg-secondary/20 px-6 py-2 text-sm font-bold text-foreground focus:outline-none focus:ring-4 focus:ring-primary/15 focus:border-primary/50"
                value={form.projectId} 
                onChange={e => setForm({...form, projectId: e.target.value})}
              >
                 <option value="">Link to Mission</option>
                 <option value="NONE">NO MISSION LINK</option>
                 {projects.map((p: any) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Technical Tags</label>
              <Input 
                placeholder="TECHNICAL, ARCHIVE, CORE" 
                value={form.tags} 
                onChange={e => setForm({...form, tags: e.target.value})}
              />
            </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsUploadDialogOpen(false)} disabled={isProcessing}>Abort</Button>
            <Button onClick={handleUpload} disabled={isProcessing || !form.title || !form.url} className="px-16 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Stabilize Artifact
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
