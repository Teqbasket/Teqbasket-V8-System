'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Save, 
  Loader2, 
  Zap, 
  Settings2, 
  Upload, 
  ImageIcon, 
  Trash2, 
  Plus, 
  Eye, 
  ShieldCheck, 
  RotateCcw, 
  ArrowLeft,
  ChevronRight,
  Monitor,
  Type,
  Binary,
  Code,
  LayoutGrid,
  Search,
  X,
  PlusCircle,
  Cpu,
  FileText,
  Target,
  Sparkles,
  Edit3,
  ExternalLink,
  Copy,
  Terminal
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/core/firebase/client';
import { updateToolsConfiguration } from '@/app/actions/tools-management';
import { stabilizeManagedNode, purgeManagedNode } from '@/app/actions/cms-management';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { ToolsSection } from '@/components/sections/tools-section';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { generateToolSpecs } from '@/ai/flows/generate-tool-specs-flow';

/**
 * APN Tools Architect - STABILIZED v4.7
 * 
 * Orchestrates the technical settings for the Tools Orbit mesh.
 * Integrated with GenAI discovery for automated metadata generation.
 * FIXED: Resolved ReferenceError for Dialog component family.
 */
export default function ToolsArchitectPage() {
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('narrative');
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [localPreviewMesh, setLocalPreviewMesh] = useState<Record<string, string>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  
  const centerLogoInputRef = useRef<HTMLInputElement>(null);
  const toolLogoInputRef = useRef<HTMLInputElement>(null);

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // 1. Registry Handshake: Section Configuration
  const { data: config, loading: loadingConfig } = useDocMesh<any>('managed_content', 'tools-configuration');
  
  // 2. Registry Handshake: Tech Stack Nodes
  const { data: technologies, loading: loadingTech } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'TECHNOLOGY'),
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc')
    ]
  );

  const [form, setForm] = useState({
    orbitSpeed: 50,
    centerLogoUrl: '',
    heading: '',
    subtitle: '',
    description: '',
    features: [] as string[]
  });

  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);
  const [nodeForm, setNodeForm] = useState<any>({
    title: '',
    description: '',
    image: '',
    websiteUrl: '',
    displayOrder: 0,
    status: 'published',
    metadata: {
      apnUsage: ''
    }
  });

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (config) {
      setForm({
        orbitSpeed: config.orbitSpeed || 50,
        centerLogoUrl: config.centerLogoUrl || '',
        heading: config.heading || '',
        subtitle: config.subtitle || '',
        description: config.description || '',
        features: config.features || []
      });
    }
  }, [config]);

  // Clean local previews on unmount
  useEffect(() => {
    return () => {
      Object.values(localPreviewMesh).forEach(url => {
        if (url.startsWith('blob:')) URL.revokeObjectURL(url);
      });
    };
  }, [localPreviewMesh]);

  const handleSaveConfig = async () => {
    if (!user || !canManage) return;
    setIsSaving(true);
    try {
      const result = await updateToolsConfiguration(form);
      if (result.success) {
        toast({ title: "Architecture Stabilized" });
      } else {
        toast({ variant: "destructive", title: "Sync Failed", description: result.error });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string, toolId?: string) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    const progressKey = toolId ? toolId : field;
    const previewUrl = URL.createObjectURL(file);
    setLocalPreviewMesh(prev => ({ ...prev, [progressKey]: previewUrl }));
    setBrokenImages(prev => ({ ...prev, [progressKey]: false }));
    setUploadProgress(prev => ({ ...prev, [progressKey]: 1 }));
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const result = await propagateMediaToRemote(formData, 'BRANDING');
      if (result.success && result.url) {
        if (toolId) {
          const tool = technologies.find(t => t.id === toolId);
          if (tool) {
            const { updatedAt, createdAt, ...cleanTool } = tool;
            await stabilizeManagedNode({ ...cleanTool, image: result.url });
            toast({ title: "Tool Visual Stabilized" });
          } else {
             setNodeForm((prev: any) => ({ ...prev, image: result.url }));
          }
        } else {
          const updatedForm = { ...form, [field]: result.url };
          setForm(updatedForm);
          await updateToolsConfiguration(updatedForm);
          toast({ title: "Center Logo Synchronized" });
        }
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "Upload Failed", description: err.message });
      setLocalPreviewMesh(prev => { const n = {...prev}; delete n[progressKey]; return n; });
    } finally {
      setUploadProgress(prev => ({ ...prev, [progressKey]: 0 }));
      if (e.target) e.target.value = '';
    }
  };

  const handleUpdateTool = async (toolId: string, data: any) => {
    if (!user || !canManage) return;
    const tool = technologies.find(t => t.id === toolId);
    if (!tool) return;
    try {
      const { updatedAt, createdAt, ...cleanTool } = tool;
      await stabilizeManagedNode({ ...cleanTool, ...data });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Update Refused", description: e.message });
    }
  };

  const handleGenerateSpecs = async () => {
    if (!nodeForm.title.trim()) {
      toast({ variant: 'destructive', title: 'Context Missing', description: 'Enter tool name to initialize discovery.' });
      return;
    }
    setIsGenerating(true);
    try {
      const specs = await generateToolSpecs({ toolName: nodeForm.title });
      setNodeForm((prev: any) => ({
        ...prev,
        description: prev.description || specs.description,
        metadata: {
          ...prev.metadata,
          apnUsage: prev.metadata.apnUsage || specs.apnUsage
        }
      }));
      toast({ title: "Intelligence Resolved", description: "Technical narratives synthesized." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Discovery Failed", description: e.message });
    } finally {
      setIsGenerating(false);
    }
  };

  const openNodeDialog = (tool: any = null) => {
    if (tool) {
      setSelectedToolId(tool.id);
      setNodeForm({
        title: tool.title || '',
        description: tool.description || '',
        image: tool.image || '',
        websiteUrl: tool.websiteUrl || '',
        displayOrder: tool.displayOrder || 0,
        status: tool.status || 'published',
        metadata: {
          apnUsage: tool.metadata?.apnUsage || ''
        }
      });
    } else {
      setSelectedToolId(null);
      setNodeForm({
        title: '',
        description: '',
        image: '',
        websiteUrl: '',
        displayOrder: technologies.length,
        status: 'published',
        metadata: {
          apnUsage: ''
        }
      });
    }
    setIsDialogOpen(true);
  };

  const handleSaveNode = async () => {
    if (!user || !canManage || !nodeForm.title) return;
    setIsProcessing('save_node');
    try {
      const payload: any = {
        title: nodeForm.title,
        slug: selectedToolId ? undefined : `tool-${Date.now()}`,
        description: nodeForm.description,
        category: 'TECHNOLOGY',
        status: nodeForm.status,
        displayOrder: nodeForm.displayOrder,
        image: nodeForm.image,
        websiteUrl: nodeForm.websiteUrl,
        metadata: { ...nodeForm.metadata }
      };
      const res = await stabilizeManagedNode({ ...payload, id: selectedToolId || undefined });
      if (res.success) {
        toast({ title: "Registry Node Stabilized" });
        setIsDialogOpen(false);
      }
    } catch (e: any) {
      toast({ variant: "destructive", title: "Action Failed", description: e.message });
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurgeTool = async (id: string) => {
    if (!canManage || !confirm('Execute clinical removal of this tool node?')) return;
    const result = await purgeManagedNode(id);
    if (result.success) toast({ title: "Node Purged" });
  };

  const addFeaturePoint = () => {
    setForm(prev => ({ ...prev, features: [...prev.features, ''] }));
  };

  const updateFeaturePoint = (idx: number, val: string) => {
    const next = [...form.features];
    next[idx] = val;
    setForm(prev => ({ ...prev, features: next }));
  };

  const removeFeaturePoint = (idx: number) => {
    setForm(prev => ({ ...prev, features: prev.features.filter((_, i) => i !== idx) }));
  };

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (err as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="space-y-4">
           <div className="flex justify-between items-center bg-background/50 p-4 rounded-xl border border-destructive/10">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Code</span>
              <Badge variant="destructive" className="font-mono text-[10px] uppercase">{errorCode}</Badge>
           </div>
           <div className="p-4 bg-background/5 rounded-xl border border-border/10">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
              <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
           </div>
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive text-white h-11 px-6 rounded-xl uppercase font-black text-[10px]">Create Required Index</Button>}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-border/50 h-11 px-6 text-[10px] font-black uppercase tracking-widest gap-2">
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  const handleImageError = (id: string) => {
    setBrokenImages(prev => ({ ...prev, [id]: true }));
  };

  if (loadingConfig || loadingTech) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Syncing Architect Mesh...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
           <button onClick={() => router.back()} className="p-2 rounded-xl hover:bg-primary/10 transition-all group">
              <ArrowLeft className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
           </button>
           <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9] uppercase">Tools Architect</h1>
           <p className="text-muted-foreground text-lg font-medium max-xl">Orchestrate the kinetic technical mesh and discovery narratives.</p>
        </div>
        <Button onClick={handleSaveConfig} disabled={isSaving} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl bg-primary text-white">
          {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
          Stabilize Architecture
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        <div className="xl:col-span-7 space-y-8">
           <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="bg-secondary/30 p-1.5 rounded-2xl h-auto flex flex-wrap border border-border/50">
                 <TabsTrigger value="narrative" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Type className="w-4 h-4" /> Narrative</TabsTrigger>
                 <TabsTrigger value="orbit" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Settings2 className="w-4 h-4" /> Orbit</TabsTrigger>
                 <TabsTrigger value="registry" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><LayoutGrid className="w-4 h-4" /> Registry</TabsTrigger>
              </TabsList>

              <div className="mt-8">
                 <TabsContent value="narrative" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-8">
                       <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3"><FileText className="w-5 h-5" /> Strategic Copy</h3>
                       <div className="space-y-6">
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Section Heading</Label>
                             <Input value={form.heading} onChange={e => setForm({...form, heading: e.target.value})} className="h-12 text-lg font-bold" />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Technical Subtitle</Label>
                             <Input value={form.subtitle} onChange={e => setForm({...form, subtitle: e.target.value})} className="h-12" />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Detailed Narrative</Label>
                             <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[120px]" />
                          </div>
                       </div>
                       
                       <div className="pt-8 border-t border-border/20 space-y-6">
                          <div className="flex justify-between items-center">
                             <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Feature Nodes (Details)</h4>
                             <Button variant="ghost" size="sm" onClick={addFeaturePoint} className="text-[9px] font-black uppercase gap-2">
                                <PlusCircle className="w-4 h-4" /> Add Label
                             </Button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             {form.features.map((feat, idx) => (
                               <div key={idx} className="flex gap-2 group animate-fade-in-up">
                                  <Input value={feat} onChange={e => updateFeaturePoint(idx, e.target.value)} className="h-10 text-xs font-bold" placeholder="e.g. Frontend Mastery" />
                                  <Button variant="ghost" size="icon" onClick={() => removeFeaturePoint(idx)} className="text-destructive h-10 w-10 shrink-0"><X className="w-4 h-4" /></Button>
                               </div>
                             ))}
                          </div>
                       </div>
                    </Card>
                 </TabsContent>

                 <TabsContent value="orbit" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-10">
                       <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3"><Monitor className="w-6 h-6 text-primary" /> Geometric Controls</h3>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                          <div className="flex flex-col items-center gap-4 text-center">
                             <div className="relative group/img shrink-0">
                                <div className="w-32 h-20 rounded-2xl bg-background border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative">
                                   {localPreviewMesh['centerLogoUrl'] || form.centerLogoUrl ? (
                                      <img src={localPreviewMesh['centerLogoUrl'] || normalizeStorageUrl(form.centerLogoUrl)} alt="" className="w-full h-full object-contain p-2" />
                                   ) : <Cpu className="w-10 h-10 opacity-20" />}
                                </div>
                                <button onClick={() => centerLogoInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-2.5 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all"><Upload className="w-4 h-4" /></button>
                                <input ref={centerLogoInputRef} type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'centerLogoUrl')} />
                             </div>
                             <p className="text-[10px] font-black uppercase opacity-60">Center Identity Node</p>
                          </div>
                          <div className="space-y-6 flex flex-col justify-center">
                             <div className="space-y-4">
                                <div className="flex justify-between items-end">
                                   <Label className="text-[10px] font-black uppercase opacity-60">Orbital Velocity</Label>
                                   <span className="text-xl font-black text-primary">{form.orbitSpeed}s</span>
                                </div>
                                <Slider value={[form.orbitSpeed]} onValueChange={v => setForm({...form, orbitSpeed: v[0]})} min={10} max={120} step={5} />
                             </div>
                          </div>
                       </div>
                    </Card>
                 </TabsContent>

                 <TabsContent value="registry" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-10">
                       <div className="flex justify-between items-center">
                          <h3 className="text-xl font-black uppercase tracking-tight">Technical Nodes</h3>
                          <Button onClick={() => openNodeDialog()} variant="outline" size="sm" className="rounded-xl h-10 px-6 gap-2 font-black uppercase text-[10px] border-primary/20 text-primary">
                             <Plus className="w-4 h-4" /> Add Tool
                          </Button>
                       </div>
                       <div className="grid grid-cols-1 gap-3">
                          {technologies.map((tool: any) => (
                             <div key={tool.id} className="p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all flex items-center justify-between group">
                                <div className="flex items-center gap-4 flex-1">
                                   <div className="relative w-12 h-12 bg-background rounded-xl border border-border/50 overflow-hidden flex items-center justify-center shrink-0">
                                      {tool.image ? <img src={normalizeStorageUrl(tool.image)} className="w-full h-full object-contain p-2" alt="" /> : <Box className="w-6 h-6 opacity-20" />}
                                   </div>
                                   <div className="flex-1">
                                      <p className="font-bold text-sm truncate uppercase">{tool.title}</p>
                                      <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest mt-0.5">{tool.displayId}</p>
                                   </div>
                                </div>
                                <div className="flex gap-2">
                                   <Button variant="ghost" size="icon" onClick={() => openNodeDialog(tool)} className="h-9 w-9 rounded-xl"><Edit3 className="w-4 h-4" /></Button>
                                   <Button variant="ghost" size="icon" onClick={() => handlePurgeTool(tool.id)} className="text-destructive h-9 w-9 rounded-xl"><Trash2 className="w-4 h-4" /></Button>
                                </div>
                             </div>
                          ))}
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
                    <Eye className="w-4 h-4" /> Live Projection
                 </h3>
                 <StatusIndicator status={permissionsLoaded ? "success" : "pending"} label="Real-time Sync" showDot />
              </div>
              <div className="p-1 rounded-[3.5rem] bg-secondary/10 border-2 border-border/30 overflow-hidden shadow-3xl">
                 <div className="bg-background rounded-[3.4rem] overflow-hidden scale-[0.5] origin-top h-[1100px] -mb-[550px] pointer-events-none select-none">
                    <ToolsSection configOverride={form} techOverride={technologies} />
                 </div>
              </div>
              <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 space-y-4">
                 <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-primary" />
                    <p className="text-[10px] font-black uppercase text-primary tracking-widest">Architect Context</p>
                 </div>
                 <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider opacity-80">
                   The technical orbit mesh is synchronized with the `TECHNOLOGY` registry. All narrative nodes are persistent across the global ecosystem.
                 </p>
              </div>
           </div>
        </div>
      </div>

      {/* Node Ingestion Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-12 shadow-3xl">
           <DialogHeader className="space-y-4 text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                 <Binary className="w-10 h-10 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black uppercase tracking-tight">{selectedToolId ? 'Edit Tool Node' : 'Initialize Node'}</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center">Define technical narratives and discovery metadata.</DialogDescription>
           </DialogHeader>

           <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-primary ml-1">Tool Identifier (Name)</Label>
                    <div className="flex gap-2">
                      <Input placeholder="e.g. AWS" value={nodeForm.title} onChange={e => setNodeForm({...nodeForm, title: e.target.value})} className="h-12 rounded-xl font-bold" />
                      <Button onClick={handleGenerateSpecs} disabled={isGenerating || !nodeForm.title} variant="outline" className="h-12 rounded-xl px-4 border-primary/20 text-primary hover:bg-primary/5">
                        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      </Button>
                    </div>
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Official Website</Label>
                    <Input placeholder="https://..." value={nodeForm.websiteUrl} onChange={e => setNodeForm({...nodeForm, websiteUrl: e.target.value})} className="h-12 rounded-xl" />
                 </div>
              </div>

              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-primary ml-1">General Description (What it does)</Label>
                 <Textarea value={nodeForm.description} onChange={e => setNodeForm({...nodeForm, description: e.target.value})} className="min-h-[100px]" placeholder="Short explanation of technical capabilities..." />
              </div>

              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-primary ml-1">APN Usage (How we use it)</Label>
                 <Textarea value={nodeForm.metadata.apnUsage} onChange={e => setNodeForm({...nodeForm, metadata: {...nodeForm.metadata, apnUsage: e.target.value}})} className="min-h-[100px]" placeholder="Specific application within our ecosystem..." />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-border/10">
                 <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase text-primary ml-1">Tool Logo</Label>
                    <div className="flex items-center gap-6 p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                       <div className="relative shrink-0">
                          <div className="w-20 h-20 bg-background rounded-xl border border-border/50 overflow-hidden shrink-0 flex items-center justify-center shadow-inner">
                             {localPreviewMesh[selectedToolId || 'node'] || nodeForm.image ? (
                                <img src={localPreviewMesh[selectedToolId || 'node'] || normalizeStorageUrl(nodeForm.image)} className="w-full h-full object-contain p-2" />
                             ) : <ImageIcon className="w-8 h-8 text-muted-foreground/20" />}
                          </div>
                          <Button variant="outline" size="icon" onClick={() => toolLogoInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-xl shadow-xl hover:scale-110"><Upload className="w-3.5 h-3.5" /></Button>
                          <input ref={toolLogoInputRef} type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'node_image', selectedToolId || 'node')} />
                       </div>
                       <p className="text-[9px] font-medium text-muted-foreground uppercase leading-relaxed tracking-wider opacity-60">High-fidelity binary node for the orbit mesh. Optimized to WebP.</p>
                    </div>
                 </div>
                 <div className="space-y-6">
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase opacity-60">Display Order</Label><Input type="number" value={nodeForm.displayOrder} onChange={e => setNodeForm({...nodeForm, displayOrder: parseInt(e.target.value) || 0})} className="h-11" /></div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase opacity-60">Registry Status</Label>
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
           </div>

           <DialogFooter className="pt-8 border-t border-border/20 gap-3">
              <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null} className="rounded-xl h-12 px-8">Abort</Button>
              <Button onClick={handleSaveNode} disabled={isProcessing !== null || !nodeForm.title} className="px-12 shadow-3xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
                 {isProcessing === 'save_node' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} 
                 Stabilize Node
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {queryError && renderDiagnosticPanel(queryError)}
    </div>
  );
}
