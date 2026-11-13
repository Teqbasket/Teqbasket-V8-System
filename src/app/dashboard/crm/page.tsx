'use client';

import React, { useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  MoreVertical, 
  Mail, 
  Phone, 
  Globe,
  ArrowUpRight,
  BadgeCheck,
  Clock,
  Briefcase,
  Plus,
  X,
  Loader2,
  Trash2,
  Edit3,
  MapPin,
  Tag as TagIcon,
  ShieldAlert,
  CalendarDays,
  StickyNote,
  Zap,
  ImageIcon,
  AlertCircle,
  Upload,
  Link as LinkIcon,
  RotateCcw,
  Terminal,
  Copy,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { promoteClientToActive, stabilizeClientNode } from '@/app/actions/client-management';
import { where, orderBy } from 'firebase/firestore';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { EmptyState } from '@/components/shared/empty-state';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '@/core/firebase/client';
import { optimizeImageToWebP } from '@/lib/image-optimization';

const MAX_LOGO_SIZE = 2 * 1024 * 1024; // 2MB

export default function CRMPage() {
  const [activeTab, setActiveTab] = useState('clients');
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const [isProcessing, setIsProcessing] = useState(false);
  const [emailError, setemailError] = useState<string | null>(null);
  
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [lastFile, setLastFile] = useState<File | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const canRead = hasPermission(APN_PERMISSIONS.CLIENTS_READ);
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  const [isClientDialogOpen, setIsClientDialogOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<any | null>(null);
  const [clientForm, setClientForm] = useState({
    name: '',
    company: '',
    publicName: '',
    logo: '',
    email: '',
    phone: '',
    address: '',
    status: 'PLANNED' as any,
    notes: '',
    internalNotes: '',
    followUpDate: '',
    tags: [] as string[],
    contacts: [] as any[]
  });

  // Explicit constraints to ensure index alignment
  const commonConstraints = useMemo(() => [
    where('isDeleted', '==', false),
    orderBy('createdAt', 'desc')
  ], []);

  const { data: clients, loading: loadingClients, error: errorClients } = useQueryMesh<any>('clients', commonConstraints, 100, permissionsLoaded && canRead);
  const { data: leads, loading: loadingLeads, error: errorLeads } = useQueryMesh<any>('leads', commonConstraints, 100, permissionsLoaded && canRead);

  const { data: industries } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'INDUSTRY'),
    where('status', '==', 'published'),
    where('isDeleted', '==', false)
  ], 100, permissionsLoaded && canRead);

  const validateEmail = (val: string) => {
    const email = val.trim();
    if (!email) {
      setemailError("Email is required.");
      return false;
    }
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
      setemailError("Please enter a valid email address.");
      return false;
    }
    setemailError(null);
    return true;
  };

  const handleOpenClientDialog = (client: any | null = null) => {
    setemailError(null);
    setUploadProgress(0);
    setUploadError(null);
    setLastFile(null);
    setLocalPreview(null);
    if (client) {
      setSelectedClient(client);
      setClientForm({
        name: client.name,
        company: client.company,
        publicName: client.publicName || '',
        logo: client.logo || '',
        email: client.email,
        phone: client.phone,
        address: client.address || '',
        status: client.status,
        notes: client.notes || '',
        internalNotes: client.internalNotes || '',
        followUpDate: client.followUpDate || '',
        tags: client.tags || [],
        contacts: client.contacts || []
      });
    } else {
      setSelectedClient(null);
      setClientForm({
        name: '', company: '', publicName: '', logo: '', email: '', phone: '', address: '',
        status: 'PLANNED', notes: '', internalNotes: '', followUpDate: '',
        tags: [], contacts: []
      });
    }
    setIsClientDialogOpen(true);
  };

  const performUpload = async (file: File) => {
    if (!storage) return;
    setUploadError(null);
    setUploadProgress(1);
    
    const previewUrl = URL.createObjectURL(file);
    setLocalPreview(previewUrl);

    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const timestamp = Date.now();
      const baseName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-z0-9.]/gi, '_').toLowerCase();
      const storagePath = `clients/logos/${timestamp}_${baseName}.webp`;
      const storageRef = ref(storage, storagePath);
      
      const uploadTask = uploadBytesResumable(storageRef, optimizedBlob);

      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(Math.max(progress, 1));
        },
        (error) => {
          setUploadError(error.message);
          setUploadProgress(0);
          toast({ variant: "destructive", title: "Upload Failed", description: error.message });
        },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          setClientForm(prev => ({ ...prev, logo: url }));
          setUploadProgress(0);
          setUploadError(null);
          setLocalPreview(null);
          toast({ title: "Logo Synchronized" });
          URL.revokeObjectURL(previewUrl);
        }
      );
    } catch (err: any) {
      setUploadError(err.message);
      setUploadProgress(0);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > MAX_LOGO_SIZE) {
      toast({ variant: "destructive", title: "File too large", description: "Logo must be under 2MB." });
      return;
    }
    setLastFile(file);
    performUpload(file);
  };

  const handleSaveClient = async () => {
    if (!user) return;
    if (uploadProgress > 0) {
      toast({ variant: 'warning', title: 'Upload Active' });
      return;
    }
    if (!validateEmail(clientForm.email)) return;

    setIsProcessing(true);
    try {
      const result = await stabilizeClientNode(user.uid, {
        ...clientForm,
        id: selectedClient?.id
      });
      if (result.success) {
        toast({ title: selectedClient ? 'Client Updated' : 'Client Added' });
        setIsClientDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Error", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredClients = useMemo(() => {
    return clients.filter((c: any) => 
      c.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      c.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [clients, searchQuery]);

  const filteredLeads = useMemo(() => {
    return leads.filter((l: any) => 
      l.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      l.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [leads, searchQuery]);

  // --- DIAGNOSTIC UTILITIES ---
  const extractIndexUrl = (error: any): string | null => {
    if (!error?.message) return null;
    const match = error.message.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/);
    return match ? match[0] : null;
  };

  const copyErrorToClipboard = (error: any) => {
    if (!error) return;
    const payload = JSON.stringify({
      code: error.code || 'UNKNOWN',
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    }, null, 2);
    
    navigator.clipboard.writeText(payload);
    toast({ title: "Diagnostics Copied", description: "Error node saved to clipboard." });
  };

  const renderDiagnosticPanel = (error: any) => {
    if (!error || !isStaffMember) return null;
    
    const indexUrl = extractIndexUrl(error);
    const errorCode = (error as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        
        <div className="space-y-4">
           <div className="flex justify-between items-center bg-background/50 p-4 rounded-xl border border-destructive/10">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Code</span>
              <Badge variant="destructive" className="font-mono text-[10px] uppercase">{errorCode}</Badge>
           </div>
           
           <div className="p-4 bg-background/50 rounded-xl border border-destructive/10">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
              <p className="text-xs font-medium text-destructive leading-relaxed font-mono whitespace-pre-wrap">{error.message}</p>
           </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && (
             <Button 
              onClick={() => window.open(indexUrl, '_blank')}
              className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2"
             >
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button 
            variant="outline" 
            onClick={() => copyErrorToClipboard(error)}
            className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest"
           >
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  if (!permissionsLoaded) return <div className="flex items-center justify-center p-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>;

  if (!canRead) return <EmptyState icon={Lock} title="Access Denied" description="You do not have permission to view the Client Registry." />;

  const activeError = activeTab === 'clients' ? errorClients : errorLeads;

  return (
    <div className="space-y-8 md:space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-[0.9]">Clients</h1>
          <p className="text-muted-foreground text-sm md:text-lg font-medium max-xl">Manage your client accounts and track new business leads.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => handleOpenClientDialog()} className="flex-1 md:flex-none inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground rounded-2xl hover:opacity-90 transition-all text-sm font-bold gap-2 shadow-xl">
            <UserPlus className="w-5 h-5" /> Add Client
          </button>
        </div>
      </div>

      <Tabs defaultValue="clients" value={activeTab} className="space-y-8" onValueChange={setActiveTab}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto inline-flex overflow-x-auto custom-scrollbar">
            <TabsTrigger value="clients" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary font-bold text-xs md:sm">Current Clients</TabsTrigger>
            <TabsTrigger value="leads" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary font-bold text-xs md:sm">Leads</TabsTrigger>
          </TabsList>
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder={`Search ${activeTab === 'clients' ? 'clients' : 'leads'}...`} className="pl-12 h-12 rounded-2xl" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
        </div>

        <TabsContent value="clients" className="animate-fade-in-up">
          {loadingClients ? (
            <div className="flex items-center justify-center p-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : errorClients ? (
            <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <div className="space-y-2">
                <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
                <p className="text-xs font-medium text-muted-foreground mt-2">Registry handshake failed. A composite index may be required to resolve this query.</p>
              </div>
              
              {renderDiagnosticPanel(errorClients)}

              <Button variant="outline" className="mt-10 rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5 shadow-xl transition-all" onClick={() => window.location.reload()}>
                <RotateCcw className="w-4 h-4" /> Retry Handshake
              </Button>
            </div>
          ) : filteredClients.length === 0 ? (
            <EmptyState icon={Users} title="No Clients Found" description="No clients resolved in registry." actionLabel="Add New Client" onAction={() => handleOpenClientDialog()} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {filteredClients.map((client: any) => (
                <Card key={client.id} className="border-none glass-card hover:scale-[1.02] transition-all duration-500 group overflow-hidden relative">
                  <CardHeader className="p-6 md:p-8 pb-4 flex flex-row items-center justify-between space-y-0">
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border transition-transform duration-500", client.status === 'PLANNED' ? "bg-secondary/10 border-border/50" : "bg-primary/10 border-primary/20 group-hover:scale-110")}>
                      {client.logo ? <div className="relative w-8 h-8"><Image src={client.logo} alt="" fill className="object-contain" unoptimized /></div> : (client.status === 'PLANNED' ? <Clock className="w-6 h-6 text-muted-foreground" /> : <BadgeCheck className="w-6 h-6 text-primary" />)}
                    </div>
                    <button onClick={() => handleOpenClientDialog(client)} className="p-2 rounded-xl hover:bg-secondary/50 text-muted-foreground hover:text-primary transition-colors"><Edit3 className="w-5 h-5" /></button>
                  </CardHeader>
                  <CardContent className="p-6 md:p-8 pt-0">
                    <div className="space-y-1 mb-6"><h3 className="text-xl md:text-2xl font-black tracking-tight group-hover:text-primary transition-colors truncate">{client.company}</h3><p className="text-[9px] font-bold font-mono uppercase tracking-widest text-primary/70">{client.displayId}</p></div>
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="space-y-1"><p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Industry</p><p className="text-xs font-bold truncate">{client.name}</p></div>
                      <div className="space-y-1 text-right"><p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Status</p><div className="flex justify-end"><StatusIndicator status={client.status} label={client.status} /></div></div>
                    </div>
                    <div className="flex items-center justify-between pt-6 border-t border-border/10">
                      <Link href={`/dashboard/crm/${client.id}`} className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2 hover:text-primary transition-all">View Profile <ArrowUpRight className="w-3.5 h-3.5" /></Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="leads" className="animate-fade-in-up">
          {errorLeads ? (
            <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <div className="space-y-2">
                <p className="text-sm font-black uppercase tracking-widest text-destructive">Leads Synchronization Failure</p>
                <p className="text-xs font-medium text-muted-foreground mt-2">A technical anomaly is preventing lead resolution.</p>
              </div>
              
              {renderDiagnosticPanel(errorLeads)}

              <Button variant="outline" className="mt-10 rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5" onClick={() => window.location.reload()}>
                <RotateCcw className="w-4 h-4" /> Retry Sync
              </Button>
            </div>
          ) : (
            <Card className="border-none glass-card overflow-hidden">
             <Table>
               <TableHeader><TableRow><TableHead>Company</TableHead><TableHead>Contact Info</TableHead><TableHead>Stage</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
               <TableBody>
                 {loadingLeads ? (
                   <TableRow><TableCell colSpan={4} className="p-12 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                 ) : filteredLeads.length === 0 ? (
                   <TableRow><TableCell colSpan={4} className="p-24 text-center text-xs font-black uppercase text-muted-foreground opacity-40">No leads resolved</TableCell></TableRow>
                 ) : (
                   filteredLeads.map((lead: any) => (
                     <TableRow key={lead.id}>
                       <TableCell><div className="flex items-center gap-4"><div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10 transition-transform group-hover:scale-110"><Briefcase className="w-5 h-5 text-primary" /></div><div><p className="font-black text-sm">{lead.name}</p><p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mt-0.5">{lead.displayId}</p></div></div></TableCell>
                       <TableCell><div className="space-y-0.5"><p className="font-bold text-xs">{lead.contact || 'Direct'}</p><p className="text-[10px] text-muted-foreground opacity-60">{lead.email}</p></div></TableCell>
                       <TableCell><Badge variant="default" className="text-[8px] font-black">{lead.status}</Badge></TableCell>
                       <TableCell className="text-right"><button className="p-2 rounded-xl hover:bg-secondary/50 transition-colors"><MoreVertical className="w-4 h-4 text-muted-foreground" /></button></TableCell>
                     </TableRow>
                   ))
                 )}
               </TableBody>
             </Table>
           </Card>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={isClientDialogOpen} onOpenChange={setIsClientDialogOpen}>
        <DialogContent className="glass-card border-none max-w-3xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight uppercase">Client Details</DialogTitle>
            <DialogDescription className="text-lg font-medium">Manage client information and industry settings.</DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Company Name</Label><Input placeholder="Entity Name" value={clientForm.company} onChange={e => setForm({...clientForm, company: e.target.value})} /></div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Industry</Label>
                <Select value={clientForm.name} onValueChange={v => setForm({...clientForm, name: v})}>
                  <SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="Select Industry" /></SelectTrigger>
                  <SelectContent className="rounded-xl">{industries.map((ind: any) => (<SelectItem key={ind.id} value={ind.title}>{ind.title}</SelectItem>))}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Email Address</Label><Input placeholder="contact@email.com" value={clientForm.email} onChange={e => setForm({...clientForm, email: e.target.value})} /></div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Status</Label>
                <Select value={clientForm.status} onValueChange={(v: any) => setForm({...clientForm, status: v})}>
                  <SelectTrigger className="rounded-xl h-11"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-xl"><SelectItem value="PLANNED">Planning</SelectItem><SelectItem value="ACTIVE">Active</SelectItem><SelectItem value="COMPLETED">Completed</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-6 pt-6 border-t border-border/20">
               <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><ImageIcon className="w-4 h-4" /> Brand Logo</h4>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                   <div className="relative group shrink-0">
                      <div className="w-24 h-24 bg-background rounded-2xl border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative">
                         {(localPreview || clientForm.logo) ? <Image src={localPreview || clientForm.logo} alt="" width={64} height={64} className="object-contain" unoptimized /> : <ImageIcon className="w-8 h-8 text-muted-foreground/20" />}
                         {uploadProgress > 0 && <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20"><Loader2 className="w-4 h-4 animate-spin text-primary" /><span className="text-[8px] font-black">{Math.round(uploadProgress)}%</span></div>}
                      </div>
                      <button type="button" onClick={() => logoInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30"><Upload className="w-4 h-4" /></button>
                      <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
                   </div>
                   <div className="flex-1 space-y-4">
                      <div className="space-y-1"><Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Public Name</Label><Input value={clientForm.publicName} onChange={e => setForm({...clientForm, publicName: e.target.value})} className="h-10 text-xs" /></div>
                      <div className="space-y-1"><Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Logo URL</Label><Input value={clientForm.logo} onChange={e => setForm({...clientForm, logo: e.target.value})} className="h-10 text-[10px]" /></div>
                   </div>
                </div>
            </div>
            <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Notes</Label><Textarea placeholder="Client notes..." className="min-h-[100px] rounded-2xl" value={clientForm.notes} onChange={e => setForm({...form, notes: e.target.value})} /></div>
          </div>
          <DialogFooter className="pt-8 border-t border-border/20"><Button variant="ghost" onClick={() => setIsClientDialogOpen(false)}>Cancel</Button><Button onClick={handleSaveClient} disabled={isProcessing || uploadProgress > 0} className="px-10 shadow-2xl">{isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : "Save Client"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
