'use client';

import React, { useState, useMemo, useRef } from 'react';
import Link from 'next/link';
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
  RotateCcw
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
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { promoteClientToActive, stabilizeClientNode } from '@/app/actions/client-management';
import { where } from 'firebase/firestore';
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
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const [isProcessing, setIsProcessing] = useState(false);
  const [emailError, setemailError] = useState<string | null>(null);
  
  // --- MEDIA RELIABILITY MESH ---
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [lastFile, setLastFile] = useState<File | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const canRead = hasPermission(APN_PERMISSIONS.CLIENTS_READ);

  // Client Dialog State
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

  const { data: clients, loading: loadingClients, error: errorClients } = useQueryMesh<any>('clients', [], 100, permissionsLoaded && canRead);
  const { data: leads, loading: loadingLeads, error: errorLeads } = useQueryMesh<any>('leads', [], 100, permissionsLoaded && canRead);

  const { data: industries, loading: loadingIndustries } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'INDUSTRY'),
    where('status', '==', 'published')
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
    setUploadProgress(1); // Start immediately
    
    // 1. Immediate local preview handshake
    const previewUrl = URL.createObjectURL(file);
    setLocalPreview(previewUrl);

    try {
      // 2. High-Fidelity Optimization Mesh
      const optimizedBlob = await optimizeImageToWebP(file);
      const timestamp = Date.now();
      const baseName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-z0-9.]/gi, '_').toLowerCase();
      const extension = 'webp';
      const storagePath = `clients/logos/${timestamp}_${baseName}.${extension}`;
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
      toast({ variant: "destructive", title: "Optimization Failed", description: err.message });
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
      toast({ variant: 'warning', title: 'Upload Active', description: 'Please wait for technical assets to stabilize.' });
      return;
    }

    if (!validateEmail(clientForm.email)) {
      toast({ variant: "destructive", title: "Validation Error", description: "Please fix the errors before saving." });
      return;
    }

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

  if (!permissionsLoaded) {
    return (
      <div className="flex items-center justify-center p-24">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!canRead) {
    return (
      <EmptyState 
        icon={Lock}
        title="Access Denied"
        description="You do not have permission to view the Client Registry."
      />
    );
  }

  return (
    <div className="space-y-8 md:space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Clients
          </h1>
          <p className="text-muted-foreground text-sm md:text-lg font-medium max-w-xl">
            Manage your client accounts and track new business leads.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={() => handleOpenClientDialog()}
            className="flex-1 md:flex-none inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground rounded-2xl hover:opacity-90 transition-all text-sm font-bold gap-2 shadow-xl"
          >
            <UserPlus className="w-5 h-5" />
            Add Client
          </button>
        </div>
      </div>

      <Tabs defaultValue="clients" className="space-y-8" onValueChange={setActiveTab}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto inline-flex overflow-x-auto custom-scrollbar">
            <TabsTrigger value="clients" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary font-bold text-xs md:text-sm">
              Current Clients
            </TabsTrigger>
            <TabsTrigger value="leads" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary font-bold text-xs md:text-sm">
              Leads
            </TabsTrigger>
          </TabsList>
          
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder={`Search ${activeTab === 'clients' ? 'clients' : 'leads'}...`} 
              className="pl-12 h-12 rounded-2xl"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <TabsContent value="clients" className="animate-fade-in-up">
          {loadingClients ? (
            <div className="flex items-center justify-center p-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : errorClients ? (
            <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-3xl">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <p className="text-sm font-black uppercase tracking-widest text-destructive">Error Loading Data</p>
              <p className="text-xs font-medium text-muted-foreground mt-2">Registry handshake failed. A composite index may be required.</p>
            </div>
          ) : filteredClients.length === 0 ? (
            <EmptyState 
              icon={Users}
              title="No Clients Found"
              description="No clients match your current search or there are no clients in the list."
              actionLabel="Add New Client"
              onAction={() => handleOpenClientDialog()}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {filteredClients.map((client: any) => (
                <Card key={client.id} className="border-none glass-card hover:scale-[1.02] transition-all duration-500 group overflow-hidden relative">
                  <CardHeader className="p-6 md:p-8 pb-4 flex flex-row items-center justify-between space-y-0">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center border transition-transform duration-500",
                      client.status === 'PLANNED' ? "bg-secondary/10 border-border/50" : "bg-primary/10 border-primary/20 group-hover:scale-110"
                    )}>
                      {client.logo ? (
                        <div className="relative w-8 h-8">
                          <Image src={client.logo} alt="" fill className="object-contain" unoptimized />
                        </div>
                      ) : (
                        client.status === 'PLANNED' ? <Clock className="w-6 h-6 text-muted-foreground" /> : <BadgeCheck className="w-6 h-6 text-primary" />
                      )}
                    </div>
                    <div className="flex gap-1 md:gap-2">
                      <button onClick={() => handleOpenClientDialog(client)} className="p-2 rounded-xl hover:bg-secondary/50 text-muted-foreground hover:text-primary transition-colors">
                        <Edit3 className="w-5 h-5" />
                      </button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 md:p-8 pt-0">
                    <div className="space-y-1 mb-6">
                      <h3 className="text-xl md:text-2xl font-black tracking-tight group-hover:text-primary transition-colors truncate">{client.company}</h3>
                      <p className="text-[9px] font-bold font-mono uppercase tracking-widest text-primary/70">{client.displayId}</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="space-y-1">
                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Industry</p>
                        <p className="text-xs font-bold truncate">{client.name}</p>
                      </div>
                      <div className="space-y-1 text-right">
                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Status</p>
                        <div className="flex justify-end"><StatusIndicator status={client.status} label={client.status} /></div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-border/10">
                      <Link href={`/dashboard/crm/${client.id}`} className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2 hover:text-primary transition-all">
                        View Profile <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                      <div className="flex gap-2">
                        {client.tags?.slice(0, 1).map((tag: string) => (
                          <Badge key={tag} variant="outline" className="text-[8px]">{tag}</Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="leads" className="animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Contact Info</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingLeads ? (
                  <TableRow><TableCell colSpan={4} className="p-12 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                ) : errorLeads ? (
                  <TableRow>
                    <TableCell colSpan={4} className="p-12 text-center">
                       <AlertCircle className="w-8 h-8 text-destructive mx-auto mb-2" />
                       <p className="text-xs font-black uppercase text-destructive tracking-widest">Error Loading Leads</p>
                    </TableCell>
                  </TableRow>
                ) : filteredLeads.map((lead: any) => (
                  <TableRow key={lead.id}>
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10 transition-transform group-hover:scale-110">
                          <Briefcase className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-black text-sm">{lead.name}</p>
                          <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mt-0.5">{lead.displayId}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-0.5">
                        <p className="font-bold text-xs">{lead.contact || 'Direct'}</p>
                        <p className="text-[10px] text-muted-foreground opacity-60">{lead.email}</p>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="default" className="text-[8px] font-black">{lead.status}</Badge></TableCell>
                    <TableCell className="text-right">
                      <button className="p-2 rounded-xl hover:bg-secondary/50 transition-colors"><MoreVertical className="w-4 h-4 text-muted-foreground" /></button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredLeads.length === 0 && !loadingLeads && !errorLeads && (
                  <TableRow><TableCell colSpan={4} className="p-12 text-center text-xs font-black uppercase text-muted-foreground opacity-40">No leads found</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Responsive Client Editor Dialog */}
      <Dialog open={isClientDialogOpen} onOpenChange={setIsClientDialogOpen}>
        <DialogContent className="glass-card border-none max-w-3xl rounded-2xl md:rounded-[2.5rem] p-6 md:p-12">
          <DialogHeader className="space-y-2 md:space-y-4">
            <DialogTitle className="text-2xl md:text-3xl font-black tracking-tight">Client Details</DialogTitle>
            <DialogDescription className="text-sm md:text-lg font-medium">Manage client information and industry settings.</DialogDescription>
          </DialogHeader>

          <div className="py-4 md:py-6 space-y-6 md:space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-2 md:pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Company Name</label>
                <Input placeholder="Entity Name" value={clientForm.company} onChange={e => setForm({...clientForm, company: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Industry</label>
                <Select value={clientForm.name} onValueChange={v => setForm({...clientForm, name: v})}>
                  <SelectTrigger className="rounded-xl h-11">
                    <SelectValue placeholder={loadingIndustries ? "Loading..." : "Select Industry"} />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {industries.length === 0 && !loadingIndustries ? (
                      <div className="p-4 text-center text-[10px] font-black uppercase text-muted-foreground">No Industries Found</div>
                    ) : (
                      industries.map((ind: any) => (
                        <SelectItem key={ind.id} value={ind.title}>{ind.title}</SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Email Address</label>
                <Input 
                  placeholder="contact@email.com" 
                  value={clientForm.email} 
                  onChange={e => {
                    const val = e.target.value;
                    setForm({...clientForm, email: val});
                    validateEmail(val);
                  }}
                  className={cn(emailError && "border-destructive focus-visible:ring-destructive/20")}
                />
                {emailError && <p className="text-[10px] font-bold text-destructive mt-1 ml-1 animate-fade-in-up">{emailError}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Status</label>
                <Select value={clientForm.status} onValueChange={(v: any) => setForm({...clientForm, status: v})}>
                  <SelectTrigger className="rounded-xl h-11"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="PLANNED">Planning</SelectItem>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="PROCESSING">Processing</SelectItem>
                    <SelectItem value="ON_HOLD">On Hold</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                    <SelectItem value="CANCELLED">Cancelled</SelectItem>
                    <SelectItem value="INACTIVE">Inactive</SelectItem>
                    <SelectItem value="ARCHIVED">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-6 pt-6 border-t border-border/20">
               <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                 <ImageIcon className="w-4 h-4" /> Brand Logo
               </h4>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 md:p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                   <div className="relative group shrink-0 mx-auto md:mx-0">
                      <div className="w-24 h-24 bg-background rounded-2xl border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative">
                         {(localPreview || clientForm.logo) ? (
                           <Image src={localPreview || clientForm.logo} alt="" width={64} height={64} className="object-contain" unoptimized />
                         ) : (
                           <ImageIcon className="w-8 h-8 text-muted-foreground/20" />
                         )}
                         {uploadProgress > 0 && (
                            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20">
                               <Loader2 className="w-4 h-4 animate-spin text-primary" />
                               <span className="text-[8px] font-black">{Math.round(uploadProgress)}%</span>
                            </div>
                         )}
                         {uploadError && (
                            <div className="absolute inset-0 bg-destructive/10 flex items-center justify-center z-20">
                               <ShieldAlert className="w-6 h-6 text-destructive" />
                            </div>
                         )}
                      </div>
                      {uploadError ? (
                        <button onClick={() => lastFile && performUpload(lastFile)} className="absolute -bottom-2 -right-2 p-2 bg-accent text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30">
                           <RotateCcw className="w-4 h-4" />
                        </button>
                      ) : (
                        <button 
                          onClick={() => logoInputRef.current?.click()}
                          disabled={uploadProgress > 0}
                          className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30"
                        >
                           <Upload className="w-4 h-4" />
                        </button>
                      )}
                      <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
                   </div>
                   <div className="flex-1 space-y-4">
                      <div className="space-y-1">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Public Name</Label>
                        <Input placeholder="e.g. Acme Corp" value={clientForm.publicName} onChange={e => setForm({...clientForm, publicName: e.target.value})} className="h-10 text-xs" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Logo Registry Hub</Label>
                        {uploadError && <p className="text-[10px] font-bold text-destructive uppercase tracking-widest">{uploadError}</p>}
                        <div className="relative">
                          <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground/40" />
                          <Input placeholder="https://..." value={clientForm.logo} onChange={e => setForm({...clientForm, logo: e.target.value})} className="h-10 text-[10px] pl-9" />
                        </div>
                      </div>
                   </div>
                </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Notes</label>
              <Textarea placeholder="Client notes..." className="min-h-[100px] rounded-2xl" value={clientForm.notes} onChange={e => setForm({...clientForm, notes: e.target.value})} />
            </div>
          </div>

          <DialogFooter className="pt-6 md:pt-8 border-t border-border/20 flex flex-col sm:flex-row gap-3">
             <Button variant="ghost" onClick={() => setIsClientDialogOpen(false)} disabled={isProcessing} className="w-full sm:w-auto">Cancel</Button>
             <Button onClick={handleSaveClient} disabled={isProcessing || !clientForm.company || !!emailError || uploadProgress > 0} className="w-full sm:w-auto px-10 shadow-2xl">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : "Save Client"}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}