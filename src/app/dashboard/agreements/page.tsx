'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { 
  FileSignature, 
  Plus, 
  Search, 
  FileText, 
  CheckCircle2, 
  Loader2, 
  ArrowUpRight,
  MoreVertical,
  Clock,
  Trash2,
  Edit3,
  ShieldCheck,
  ChevronRight,
  Users,
  Briefcase,
  Target,
  Send,
  Eye,
  XCircle,
  FileEdit,
  History
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { useToast } from '@/hooks/use-toast';
import { createAgreementNode, sendAgreementToClient } from '@/app/actions/agreement-management';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { where } from 'firebase/firestore';

export default function AgreementRegistry() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { user } = useUser();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  const isClient = profile?.roles?.includes('CLIENT');

  // --- IDENTITY ISOLATION MESH ---
  // Apply mandatory client-side filters for Client identity nodes to prevent wide-read rejection.
  const clientConstraints = useMemo(() => {
    if (!user || !permissionsLoaded) return [where('isDeleted', '==', true)]; // Safe block
    return isClient ? [where('clientId', '==', user.uid)] : [];
  }, [isClient, user?.uid, permissionsLoaded]);

  const { data: agreements, loading: loadingAgreements } = useQueryMesh<any>('agreements', clientConstraints, 100, permissionsLoaded);
  const { data: templates, loading: loadingTemplates } = useQueryMesh<any>('agreementTemplates', [], 100, permissionsLoaded);
  const { data: clients, loading: loadingClients } = useQueryMesh<any>('clients', [], 100, permissionsLoaded && !isClient);
  const { data: projects, loading: loadingProjects } = useQueryMesh<any>('projects', clientConstraints, 100, permissionsLoaded);

  const [form, setForm] = useState({
    title: '',
    clientId: '',
    projectId: '',
    templateId: '',
    sections: {
      scope: '',
      deliverables: '',
      timeline: '',
      paymentTerms: '',
      revisions: '',
      maintenance: '',
      confidentiality: 'Standard confidentiality terms apply. All technical details, business logic, and financial parameters remain strictly confidential.',
      ipOwnership: 'Upon full payment, all rights to the project deliverables transfer to the Client.',
      termination: '30-day notice required for project termination by either party.',
      serviceTerms: 'Standard APN WebWorks service terms apply.'
    }
  });

  const handleCreate = async () => {
    if (!user) return;
    setIsProcessing('create');
    try {
      const result = await createAgreementNode(user.uid, form);
      if (result.success) {
        toast({ title: "Agreement Created", description: `Agreement ${result.displayId} has been added to the registry.` });
        setIsDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Error", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSend = async (id: string) => {
    if (!user) return;
    setIsProcessing(id);
    try {
      const result = await sendAgreementToClient(user.uid, id);
      if (result.success) {
        toast({ title: "Agreement Sent", description: "The agreement has been sent to the client." });
      } else {
        toast({ variant: "destructive", title: "Error", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find((t: any) => t.id === templateId);
    if (template) {
      setForm({
        ...form,
        templateId,
        sections: { ...template.defaultSections }
      });
    }
  };

  const filteredAgreements = useMemo(() => {
    return agreements.filter((a: any) => 
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      a.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [agreements, searchQuery]);

  const isLoading = !permissionsLoaded || loadingAgreements || loadingTemplates || (loadingClients && !isClient) || loadingProjects;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Synchronizing Agreements...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Agreements
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            {isClient ? 'Review and sign your project agreements.' : 'Manage client contracts and legal agreements.'}
          </p>
        </div>
        <div className="flex gap-4">
           <div className="relative w-64">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
             <Input 
              placeholder="Search agreements..." 
              className="pl-12 rounded-2xl h-12" 
              value={searchQuery} 
              onChange={e => setSearchQuery(e.target.value)} 
             />
           </div>
           {!isClient && hasPermission(APN_PERMISSIONS.AGREEMENTS_CREATE) && (
             <Button onClick={() => setIsDialogOpen(true)} className="gap-2 h-12 rounded-2xl shadow-2xl">
               <Plus className="w-5 h-5" /> Add Agreement
             </Button>
           )}
        </div>
      </div>

      {filteredAgreements.length === 0 ? (
        <EmptyState 
          icon={FileSignature} 
          title="No Agreements Found" 
          description={isClient ? "You have no agreements pending or completed at this time." : "No agreements have been created yet."} 
          actionLabel={!isClient ? "Create First Agreement" : undefined}
          onAction={!isClient ? () => setIsDialogOpen(true) : undefined} 
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredAgreements.map((agr: any) => (
            <Card key={agr.id} className="border-none glass-card group hover:scale-[1.01] transition-all duration-500 overflow-hidden relative">
               <CardHeader className="p-10 pb-4 flex flex-row items-start justify-between space-y-0">
                  <div className="space-y-1">
                     <p className="text-[10px] font-bold font-mono text-primary/70 uppercase tracking-[0.2em]">{agr.displayId}</p>
                     <CardTitle className="text-3xl font-black tracking-tight group-hover:text-primary transition-colors">{agr.title}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusIndicator status={['COMPLETED', 'SIGNED'].includes(agr.status) ? 'success' : agr.status === 'DECLINED' ? 'error' : 'pending'} label={agr.status} />
                    {!isClient && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-4 h-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 rounded-2xl glass-card p-2">
                          <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest px-4 py-2">Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator className="bg-border/50" />
                          <DropdownMenuItem asChild className="rounded-xl px-4 py-2 font-bold gap-2 cursor-pointer">
                             <Link href={`/dashboard/agreements/${agr.id}`}><Eye className="w-4 h-4" /> View Details</Link>
                          </DropdownMenuItem>
                          {agr.status === 'DRAFT' && (
                            <DropdownMenuItem onClick={() => handleSend(agr.id)} disabled={isProcessing === agr.id} className="rounded-xl px-4 py-2 font-bold gap-2 text-primary">
                              {isProcessing === agr.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} 
                              Send to Client
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator className="bg-border/50" />
                          <DropdownMenuItem className="rounded-xl px-4 py-2 font-bold gap-3 text-destructive">
                             <XCircle className="w-4 h-4" /> Void Agreement
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
               </CardHeader>
               <CardContent className="p-10 pt-6">
                  <div className="grid grid-cols-2 gap-8 mb-8">
                     <div className="space-y-1">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Client</p>
                        <p className="text-sm font-bold truncate">
                          {isClient ? profile?.company || profile?.name : (clients.find((c: any) => c.id === agr.clientId)?.company || 'Resolving...')}
                        </p>
                     </div>
                     <div className="space-y-1 text-right">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Project</p>
                        <p className="text-sm font-bold truncate">{projects.find((p: any) => p.id === agr.projectId)?.title || 'No Project Link'}</p>
                     </div>
                  </div>

                  <div className="flex items-center justify-between pt-8 border-t border-border/10">
                     <div className="flex items-center gap-3">
                        {agr.signatures?.client ? (
                          <Badge variant="success" className="gap-1.5"><ShieldCheck className="w-3 h-3" /> Signed</Badge>
                        ) : agr.status === 'SENT' || agr.status === 'VIEWED' ? (
                          <Badge variant="warning" className="gap-1.5 animate-pulse">Awaiting Signature</Badge>
                        ) : (
                          <Badge variant="outline" className="opacity-50">Draft</Badge>
                        )}
                     </div>
                     <Link href={`/dashboard/agreements/${agr.id}`} className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
                        Open Agreement <ArrowUpRight className="w-4 h-4" />
                     </Link>
                  </div>
               </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Initiation Dialog */}
      {!isClient && (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
            <DialogHeader className="space-y-4">
              <DialogTitle className="text-3xl font-black tracking-tight">New Agreement</DialogTitle>
              <DialogDescription className="text-lg font-medium">Create a new contract or agreement for a client.</DialogDescription>
            </DialogHeader>

            <div className="py-6 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Title</Label>
                     <Input placeholder="e.g. Service Agreement: V8 Kernel" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="h-12 font-bold" />
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Template</Label>
                     <Select value={form.templateId} onValueChange={handleTemplateSelect}>
                        <SelectTrigger className="rounded-2xl h-11"><SelectValue placeholder="Select Template" /></SelectTrigger>
                        <SelectContent className="rounded-2xl">
                           {templates.map((t: any) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                        </SelectContent>
                     </Select>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Client</Label>
                     <Select value={form.clientId} onValueChange={v => setForm({...form, clientId: v, projectId: ''})}>
                        <SelectTrigger className="rounded-2xl h-11"><SelectValue placeholder="Select Client" /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                           {clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}
                        </SelectContent>
                     </Select>
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Project</Label>
                     <Select value={form.projectId} onValueChange={v => setForm({...form, projectId: v})}>
                        <SelectTrigger className="rounded-2xl h-11"><SelectValue placeholder="Select Project" /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                           <SelectItem value="DIRECT">No Project Link</SelectItem>
                           {projects.filter((p: any) => p.clientId === form.clientId).map((p: any) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                        </SelectContent>
                     </Select>
                  </div>
               </div>

               <div className="space-y-6 pt-6 border-t border-border/20">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Content Sections</h4>
                  <div className="grid grid-cols-1 gap-6">
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Project Scope</Label>
                        <Textarea placeholder="Define the work scope..." value={form.sections.scope} onChange={e => setForm({...form, sections: {...form.sections, scope: e.target.value}})} />
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Deliverables</Label>
                        <Textarea placeholder="List the specific deliverables..." value={form.sections.deliverables} onChange={e => setForm({...form, sections: {...form.sections, deliverables: e.target.value}})} />
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Timeline</label>
                           <Textarea placeholder="Define the schedule..." value={form.sections.timeline} onChange={e => setForm({...form, sections: {...form.sections, timeline: e.target.value}})} />
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Payment Terms</label>
                           <Textarea placeholder="Define payment structure..." value={form.sections.paymentTerms} onChange={e => setForm({...form, sections: {...form.sections, paymentTerms: e.target.value}})} />
                        </div>
                     </div>
                  </div>
               </div>
            </div>

            <DialogFooter className="pt-8 border-t border-border/20">
              <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null}>Cancel</Button>
              <Button onClick={handleCreate} disabled={isProcessing !== null || !form.title || !form.clientId} className="px-12 shadow-2xl">
                {isProcessing === 'create' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <FileSignature className="w-4 h-4 mr-2" />}
                Create Agreement
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}