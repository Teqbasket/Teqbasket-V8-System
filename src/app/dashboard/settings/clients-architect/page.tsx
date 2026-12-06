'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Save as LucideSave, 
  Loader2 as LucideLoader2, 
  Plus as LucidePlus, 
  Trash2 as LucideTrash2, 
  Edit3 as LucideEdit3, 
  Upload as LucideUpload, 
  ImageIcon as LucideImageIcon, 
  Layout as LucideLayout,
  Target as LucideTarget,
  Type as LucideType,
  Zap as LucideZap,
  Globe as LucideGlobe,
  Monitor as LucideMonitor, 
  Smartphone as LucideSmartphone,
  ChevronRight as LucideChevronRight,
  ShieldCheck as LucideShieldCheck,
  RotateCcw as LucideRotateCcw,
  ArrowLeft as LucideArrowLeft,
  Settings2 as LucideSettings2,
  FileText as LucideFileText,
  Building2 as LucideBuilding2,
  X as LucideX,
  PlusCircle as LucidePlusCircle,
  Eye as LucideEye,
  Link as LucideLinkIcon,
  Layers as LucideLayers
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { stabilizeManagedNode, purgeManagedNode } from '@/app/actions/cms-management';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { ClientsOrbitSection } from '@/components/sections/clients-orbit-section';
import { cn } from '@/lib/utils';
import { where, orderBy } from 'firebase/firestore';

/**
 * APN Clients Architect - STABILIZED v1.3
 * 
 * Orchestrates the "Our Clients" kinetic orbit section narrative and logo registry.
 * FIXED: Resolved ReferenceError for Select component family.
 */
export default function ClientsArchitectPage() {
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [activeTab, setActiveTab] = useState('narrative');
  const [isSaving, setIsSaving] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  
  const logoInputRef = useRef<HTMLInputElement>(null);

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);

  // 1. Authoritative Registry Handshake: Section Configuration
  const { data: configNode, loading: loadingConfig } = useDocMesh<any>('managed_content', 'clients-configuration');
  
  // 2. Registry Handshake: Client Logos (Tech Stack Subset)
  const { data: clientLogos, loading: loadingLogos } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'CLIENT_LOGOS'),
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc')
    ]
  );

  const [form, setForm] = useState({
    heading: 'OUR CLIENTS',
    subtitle: 'Partnerships built around your goals',
    description: 'Every business has its own customers, challenges, and plans for growth. We work closely with our clients to understand what they need, then design and deliver digital solutions that fit their workflows and budget.'
  });

  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [nodeForm, setNodeForm] = useState({
    title: '',
    image: '',
    websiteUrl: '',
    displayOrder: 0,
    status: 'published' as any
  });

  useEffect(() => {
    if (configNode?.metadata) {
      setForm(configNode.metadata);
    }
  }, [configNode]);

  const handleSaveConfig = async () => {
    if (!user || !canManage) return;
    setIsSaving(true);
    try {
      const result = await stabilizeManagedNode({
        id: 'clients-configuration', // ENFORCED: Stable ID for discovery
        title: 'Clients Section Configuration',
        category: 'CLIENT_LOGOS_PAGE',
        status: 'published',
        metadata: { ...form }
      });
      if (result.success) {
        toast({ title: "Architecture Stabilized" });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const openNodeDialog = (node: any = null) => {
    if (node) {
      setSelectedNode(node);
      setNodeForm({
        title: node.title || '',
        image: node.image || '',
        websiteUrl: node.websiteUrl || '',
        displayOrder: node.displayOrder || 0,
        status: node.status || 'published'
      });
    } else {
      setSelectedNode(null);
      setNodeForm({
        title: '', image: '', websiteUrl: '', displayOrder: clientLogos.length, status: 'published'
      });
    }
    setIsDialogOpen(true);
  };

  const handleSaveNode = async () => {
    if (!user || !nodeForm.title) return;
    setIsProcessing('save_node');
    try {
      const slug = nodeForm.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const result = await stabilizeManagedNode({
        id: selectedNode?.id,
        title: nodeForm.title,
        slug: selectedNode?.slug || `client-${slug}-${Date.now()}`,
        category: 'CLIENT_LOGOS',
        status: nodeForm.status,
        displayOrder: nodeForm.displayOrder,
        image: nodeForm.image,
        websiteUrl: nodeForm.websiteUrl
      });
      if (result.success) {
        toast({ title: "Identity Node Stabilized" });
        setIsDialogOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploadProgress({ node: 1 });
    const formData = new FormData();
    formData.append('file', file);

    try {
      const result = await propagateMediaToRemote(formData, 'BRANDING');
      if (result.success && result.url) {
        setNodeForm(prev => ({ ...prev, image: result.url! }));
        toast({ title: "Visual Node Synchronized" });
      }
    } finally {
      setUploadProgress({});
      if (e.target) e.target.value = '';
    }
  };

  const handlePurgeNode = async (id: string) => {
    if (!canManage || !confirm('Execute clinical removal of this identity node?')) return;
    const result = await purgeManagedNode(id);
    if (result.success) toast({ title: "Node Purged" });
  };

  if (!permissionsLoaded || loadingLogos || loadingConfig) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <LucideLoader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Syncing Architect Mesh...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
           <button onClick={() => router.back()} className="p-2 rounded-xl hover:bg-primary/10 transition-all group">
              <LucideArrowLeft className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
           </button>
           <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9] uppercase">Clients Architect</h1>
           <p className="text-muted-foreground text-lg font-medium max-xl">Orchestrate the kinetic reputation mesh and partnership narrative.</p>
        </div>
        <Button onClick={handleSaveConfig} disabled={isSaving} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl bg-primary text-white">
          {isSaving ? <LucideLoader2 className="w-5 h-5 animate-spin mr-2" /> : <LucideSave className="w-5 h-5 mr-2" />}
          Stabilize Section
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        <div className="xl:col-span-7 space-y-8">
           <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="bg-secondary/30 p-1.5 rounded-2xl h-auto flex flex-wrap border border-border/50">
                 <TabsTrigger value="narrative" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><LucideType className="w-4 h-4" /> Narrative</TabsTrigger>
                 <TabsTrigger value="registry" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><LucideLayers className="w-4 h-4" /> Registry</TabsTrigger>
              </TabsList>

              <div className="mt-8">
                 <TabsContent value="narrative" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-8">
                       <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3"><LucideFileText className="w-5 h-5" /> Strategic Copy</h3>
                       <div className="space-y-6">
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Section Heading</Label>
                             <Input value={form.heading} onChange={e => setForm({...form, heading: e.target.value})} className="h-12 text-lg font-bold" />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Section Subtitle</Label>
                             <Input value={form.subtitle} onChange={e => setForm({...form, subtitle: e.target.value})} className="h-12" />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Detailed Narrative</Label>
                             <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[120px]" />
                          </div>
                       </div>
                    </Card>
                 </TabsContent>

                 <TabsContent value="registry" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-10">
                       <div className="flex justify-between items-center">
                          <h3 className="text-xl font-black uppercase tracking-tight">Active Partners</h3>
                          <Button onClick={() => openNodeDialog()} variant="outline" size="sm" className="rounded-xl h-10 px-6 gap-2 font-black uppercase text-[10px] border-primary/20 text-primary">
                             <LucidePlus className="w-4 h-4" /> Add Identity Node
                          </Button>
                       </div>
                       <div className="grid grid-cols-1 gap-3">
                          {clientLogos.map((node: any) => (
                             <div key={node.id} className="p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all flex items-center justify-between group">
                                <div className="flex items-center gap-4 flex-1 min-w-0">
                                   <div className="relative w-12 h-12 bg-white rounded-xl border border-border/50 overflow-hidden flex items-center justify-center shrink-0">
                                      {node.image ? <img src={normalizeStorageUrl(node.image)} className="w-full h-full object-contain p-2" alt="" /> : <LucideBuilding2 className="w-6 h-6 opacity-20" />}
                                   </div>
                                   <div className="flex-1 min-w-0">
                                      <p className="font-bold text-sm truncate uppercase">{node.title}</p>
                                      <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest mt-0.5">{node.displayId}</p>
                                   </div>
                                </div>
                                <div className="flex gap-2">
                                   <Button variant="ghost" size="icon" onClick={() => openNodeDialog(node)} className="h-9 w-9 rounded-xl"><LucideEdit3 className="w-4 h-4" /></Button>
                                   <Button variant="ghost" size="icon" onClick={() => handlePurgeNode(node.id)} className="text-destructive h-9 w-9 rounded-xl"><LucideTrash2 className="w-4 h-4" /></Button>
                                </div>
                             </div>
                          ))}
                          {clientLogos.length === 0 && <p className="text-center py-10 opacity-40 uppercase font-black text-xs">Registry Empty</p>}
                       </div>
                    </Card>
                 </TabsContent>
              </div>
           </Tabs>
        </div>

        {/* 3. Live Projection Mesh */}
        <div className="xl:col-span-5 space-y-8">
           <div className="sticky top-24 space-y-8">
              <div className="flex items-center justify-between px-2">
                 <h3 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-3">
                    <LucideEye className="w-4 h-4" /> Live Projection
                 </h3>
                 <StatusIndicator status={permissionsLoaded ? "success" : "pending"} label="Real-time Sync" showDot />
              </div>
              <div className="p-1 rounded-[3.5rem] bg-secondary/10 border-2 border-border/30 overflow-hidden shadow-3xl">
                 <div className="bg-background rounded-[3.4rem] overflow-hidden scale-[0.45] origin-top h-[1100px] -mb-[550px] pointer-events-none select-none">
                    <ClientsOrbitSection />
                 </div>
              </div>
              <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 space-y-4">
                 <div className="flex items-center gap-3">
                    <LucideShieldCheck className="w-5 h-5 text-primary" />
                    <p className="text-[10px] font-black uppercase text-primary tracking-widest">Architect Context</p>
                 </div>
                 <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider opacity-80">
                   The kinetic reputation mesh is synchronized with the `CLIENT_LOGOS` registry. All narrative nodes are persistent across the global ecosystem.
                 </p>
              </div>
           </div>
        </div>
      </div>

      {/* Identity Node Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <LucideBuilding2 className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black uppercase tracking-tight uppercase">{selectedNode ? 'Edit Identity' : 'Initialize Node'}</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Define parameters for the client identity node.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-primary ml-1">Client Name / Identifier</Label>
                <Input placeholder="e.g. Solis Energy Hub" value={nodeForm.title} onChange={e => setNodeForm({...nodeForm, title: e.target.value})} className="h-12 rounded-xl font-bold" />
             </div>

             <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase text-primary ml-1">Identity Visual (Logo)</Label>
                <div className="flex items-center gap-6 p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                   <div className="relative shrink-0">
                      <div className="w-20 h-20 bg-white rounded-2xl border border-border/50 overflow-hidden shrink-0 flex items-center justify-center shadow-inner">
                         {nodeForm.image ? <img src={normalizeStorageUrl(nodeForm.image)} className="w-full h-full object-contain p-2" /> : <LucideImageIcon className="w-8 h-8 text-muted-foreground/20" />}
                         {uploadProgress['node'] > 0 && <div className="absolute inset-0 bg-background/80 flex items-center justify-center animate-pulse"><LucideLoader2 className="w-5 h-5 animate-spin text-primary" /></div>}
                      </div>
                      <Button variant="outline" size="icon" onClick={() => logoInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all"><LucideUpload className="w-3.5 h-3.5" /></Button>
                      <input ref={logoInputRef} type="file" className="hidden" accept="image/*" onChange={handleAssetUpload} />
                   </div>
                   <div className="flex-1 space-y-1">
                      <p className="text-sm font-black uppercase">Upload Logo</p>
                      <p className="text-[9px] font-medium text-muted-foreground uppercase leading-relaxed tracking-wider opacity-60">High-fidelity binary node for the reputation mesh. Optimized to WebP. Max 20MB.</p>
                   </div>
                </div>
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-primary ml-1">Handshake Link (Optional)</Label>
                <div className="relative group">
                   <LucideLinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40 group-focus-within:text-primary transition-colors" />
                   <Input placeholder="https://..." value={nodeForm.websiteUrl} onChange={e => setNodeForm({...nodeForm, websiteUrl: e.target.value})} className="h-12 pl-12 rounded-xl bg-background font-mono text-xs" />
                </div>
             </div>

             <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Display Rank (Order)</Label>
                   <Input type="number" value={nodeForm.displayOrder} onChange={e => setNodeForm({...nodeForm, displayOrder: parseInt(e.target.value) || 0})} className="h-11 rounded-xl" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Registry Status</Label>
                   <Select value={nodeForm.status} onValueChange={v => setNodeForm({...nodeForm, status: v})}>
                      <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         <SelectItem value="published">PUBLISHED</SelectItem>
                         <SelectItem value="draft">DRAFT NODE</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20 gap-3">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null} className="rounded-xl h-12 px-8">Abort</Button>
             <Button onClick={handleSaveNode} disabled={isProcessing !== null || !nodeForm.title || !nodeForm.image} className="px-12 shadow-3xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
                {isProcessing === 'save_node' ? <LucideLoader2 className="w-4 h-4 animate-spin mr-2" /> : <LucideSave className="w-4 h-4 mr-2" />} 
                Stabilize Identity
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
