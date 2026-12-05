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
  Cpu
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { updateToolsConfiguration } from '@/app/actions/tools-management';
import { stabilizeManagedNode, purgeManagedNode } from '@/app/actions/cms-management';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { ToolsSection } from '@/components/sections/tools-section';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * APN Tools Architect - STABILIZED v3.1
 * 
 * Orchestrates the technical settings for the Tools Orbit mesh.
 * HARDENED: Implements Local Preview Mesh and resolves 'server-only' boundary errors.
 * RECALIBRATED: SCRUBS Firestore objects before server action propagation.
 */
export default function ToolsArchitectPage() {
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [isSaving, setIsSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [localPreviewMesh, setLocalPreviewMesh] = useState<Record<string, string>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  
  const centerLogoInputRef = useRef<HTMLInputElement>(null);
  const toolLogoInputRef = useRef<HTMLInputElement>(null);

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);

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
    centerLogoUrl: ''
  });

  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);

  useEffect(() => {
    if (config) {
      setForm({
        orbitSpeed: config.orbitSpeed || 50,
        centerLogoUrl: config.centerLogoUrl || ''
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
        toast({ title: "Section Settings Stabilized" });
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
    
    // 1. Establish Local Preview Handshake
    const previewUrl = URL.createObjectURL(file);
    setLocalPreviewMesh(prev => ({ ...prev, [progressKey]: previewUrl }));
    setBrokenImages(prev => ({ ...prev, [progressKey]: false }));
    
    setUploadProgress(prev => ({ ...prev, [progressKey]: 1 }));
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      // Direct propagation to BRANDING for immediate public visibility
      const result = await propagateMediaToRemote(formData, 'BRANDING');
      
      if (result.success && result.url) {
        if (toolId) {
          // --- TECHNICAL STACK MESH STABILIZATION ---
          const tool = technologies.find(t => t.id === toolId);
          if (tool) {
            // SCRUB: Strip non-serializable Firestore fields before server propagation
            const { updatedAt, createdAt, ...cleanTool } = tool;
            await stabilizeManagedNode({
              ...cleanTool,
              image: result.url
            });
            toast({ title: "Tool Visual Stabilized", description: `${tool.title} registry updated.` });
          }
        } else {
          // --- CENTER LOGO STABILIZATION ---
          const updatedForm = { ...form, [field]: result.url };
          setForm(updatedForm);
          await updateToolsConfiguration(updatedForm);
          toast({ title: "Center Logo Synchronized" });
        }
      }
    } catch (err: any) {
      console.error('[TOOLS ARCHITECT] Upload Failure:', err.message);
      toast({ variant: "destructive", title: "Upload Failed", description: err.message });
      setLocalPreviewMesh(prev => {
        const next = { ...prev };
        delete next[progressKey];
        return next;
      });
      URL.revokeObjectURL(previewUrl);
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
      await stabilizeManagedNode({
        ...cleanTool,
        ...data
      });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Update Refused", description: e.message });
    }
  };

  const handleAddTool = async () => {
    if (!user || !canManage) return;
    try {
      const result = await stabilizeManagedNode({
        title: 'New Tool Node',
        slug: `tool-${Date.now()}`,
        category: 'TECHNOLOGY',
        status: 'published',
        displayOrder: technologies.length + 1,
        image: ''
      });
      if (result.success) {
        toast({ title: "Registry Node Initialized" });
      }
    } catch (e: any) {
      toast({ variant: "destructive", title: "Action Failed", description: e.message });
    }
  };

  const handlePurgeTool = async (id: string) => {
    if (!canManage || !confirm('Execute clinical removal of this tool node?')) return;
    const result = await purgeManagedNode(id);
    if (result.success) toast({ title: "Node Purged" });
  };

  const handleImageError = (key: string) => {
    setBrokenImages(prev => ({ ...prev, [key]: true }));
  };

  // --- SUB-COMPONENTS ---
  const AssetBox = ({ label, desc, icon: Icon, value, progressKey, onUpload }: any) => {
    const previewUrl = localPreviewMesh[progressKey];
    const registryUrl = normalizeStorageUrl(value);
    const displayUrl = previewUrl || registryUrl;
    const isError = brokenImages[progressKey];
    const progress = uploadProgress[progressKey] || 0;

    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="relative group/img shrink-0">
          <div className="w-32 h-20 rounded-2xl bg-background border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative">
            {(displayUrl && !isError) ? (
              <img 
                src={displayUrl} 
                alt="" 
                className="w-full h-full object-contain p-2" 
                onError={() => handleImageError(progressKey)}
              />
            ) : (
              <Icon className="w-8 h-8 text-muted-foreground/20" />
            )}
            {progress > 0 && (
              <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-20">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
              </div>
            )}
          </div>
          <button 
            type="button"
            onClick={onUpload}
            className="absolute -bottom-2 -right-2 p-2.5 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30"
          >
            <Upload className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="space-y-1">
          <p className="text-xs font-black uppercase">{label}</p>
          <p className="text-[8px] font-bold text-muted-foreground uppercase leading-tight max-w-[140px]">{desc}</p>
        </div>
      </div>
    );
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
           <p className="text-muted-foreground text-lg font-medium max-xl">Orchestrate the technical orbit mesh and tool registry.</p>
        </div>
        <Button onClick={handleSaveConfig} disabled={isSaving} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl bg-primary text-white">
          {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
          Save Architecture
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        <div className="xl:col-span-7 space-y-8">
           <Card className="border-none glass-card p-10 space-y-10">
              <div className="space-y-8">
                 <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3">
                    <Settings2 className="w-6 h-6 text-primary" /> Orbit Parameters
                 </h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-6">
                       <AssetBox 
                         label="Center Identity Node" 
                         progressKey="centerLogoUrl" 
                         desc="The fixed logo in the orbit center. Max 5MB." 
                         icon={Cpu} 
                         value={form.centerLogoUrl}
                         onUpload={() => centerLogoInputRef.current?.click()}
                       />
                       <input ref={centerLogoInputRef} type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'centerLogoUrl')} />
                    </div>
                    <div className="space-y-8 flex flex-col justify-center">
                       <div className="space-y-4">
                          <div className="flex justify-between items-end px-1">
                             <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Orbital Velocity</Label>
                             <span className="text-xl font-black text-primary">{form.orbitSpeed}s</span>
                          </div>
                          <Slider value={[form.orbitSpeed]} onValueChange={v => setForm({...form, orbitSpeed: v[0]})} min={10} max={120} step={5} />
                       </div>
                    </div>
                 </div>
              </div>
           </Card>

           <Card className="border-none glass-card p-10 space-y-10">
              <div className="flex justify-between items-center">
                 <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3">
                    <Binary className="w-6 h-6 text-primary" /> Technical Stack Mesh
                 </h3>
                 <Button onClick={handleAddTool} variant="outline" size="sm" className="rounded-xl h-10 px-6 gap-2 font-black uppercase text-[10px] tracking-widest border-primary/20 text-primary">
                    <Plus className="w-4 h-4" /> Add Tool
                 </Button>
              </div>

              <div className="space-y-4">
                 {technologies.length === 0 ? (
                   <EmptyState icon={Code} title="Registry Quiescent" description="No technical nodes resolved." />
                 ) : (
                   <div className="grid grid-cols-1 gap-3">
                      {technologies.map((tool: any) => {
                        const progressKey = tool.id;
                        const displayUrl = localPreviewMesh[progressKey] || normalizeStorageUrl(tool.image);
                        const isError = brokenImages[progressKey];
                        const progress = uploadProgress[progressKey] || 0;

                        return (
                          <div key={tool.id} className="group p-5 bg-secondary/5 rounded-[2rem] border border-transparent hover:border-primary/20 transition-all flex items-center justify-between gap-6">
                            <div className="flex items-center gap-6 flex-1 min-w-0">
                                <div className="relative group/logo shrink-0">
                                   <div className="w-16 h-16 rounded-2xl bg-background border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative">
                                      {(displayUrl && !isError) ? (
                                         <img 
                                           src={displayUrl} 
                                           alt="" 
                                           className="w-full h-full object-contain p-2" 
                                           onError={() => handleImageError(progressKey)}
                                         />
                                      ) : (
                                         <ImageIcon className="w-6 h-6 text-muted-foreground/20" />
                                      )}
                                      {progress > 0 && (
                                        <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                                           <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                        </div>
                                      )}
                                   </div>
                                   <button 
                                    onClick={() => { setSelectedToolId(tool.id); setTimeout(() => toolLogoInputRef.current?.click(), 50); }}
                                    className="absolute -bottom-1.5 -right-1.5 p-2 bg-primary text-white rounded-lg shadow-lg hover:scale-110 active:scale-95 transition-all"
                                   >
                                      <Upload className="w-3.5 h-3.5" />
                                   </button>
                                </div>
                                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                                   <div className="space-y-1">
                                      <Label className="text-[8px] font-black uppercase opacity-40 ml-1">Identifier (Name)</Label>
                                      <Input value={tool.title} onChange={e => handleUpdateTool(tool.id, { title: e.target.value })} className="h-10 text-xs font-bold bg-background/50" />
                                   </div>
                                   <div className="space-y-1">
                                      <Label className="text-[8px] font-black uppercase opacity-40 ml-1">Rank (Order)</Label>
                                      <Input type="number" value={tool.displayOrder} onChange={e => handleUpdateTool(tool.id, { displayOrder: parseInt(e.target.value) || 0 })} className="h-10 text-xs font-bold bg-background/50 w-24" />
                                   </div>
                                </div>
                             </div>
                             <div className="flex gap-2">
                                <Button variant="ghost" size="icon" onClick={() => handlePurgeTool(tool.id)} className="text-destructive hover:bg-destructive/5 rounded-xl h-10 w-10"><Trash2 className="w-4 h-4" /></Button>
                             </div>
                          </div>
                        );
                      })}
                      <input ref={toolLogoInputRef} type="file" className="hidden" accept="image/*" onChange={e => selectedToolId && handleAssetUpload(e, 'tool_image', selectedToolId)} />
                   </div>
                 )}
              </div>
           </Card>
        </div>

        <div className="xl:col-span-5 space-y-8">
           <div className="sticky top-24 space-y-8">
              <div className="flex items-center justify-between px-2">
                 <h3 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-3">
                    <Eye className="w-4 h-4" /> High-Fidelity Projection
                 </h3>
                 <StatusIndicator status={permissionsLoaded ? "success" : "pending"} label={permissionsLoaded ? "Real-time Sync Active" : "Connecting..."} showDot />
              </div>
              <div className="p-1 rounded-[3.5rem] bg-secondary/10 border-2 border-border/30 overflow-hidden shadow-3xl flex items-center justify-center">
                 <div className="bg-background rounded-[3.4rem] overflow-hidden scale-[0.8] origin-center h-[500px] w-full pointer-events-none select-none">
                    <ToolsSection configOverride={form} techOverride={technologies} />
                 </div>
              </div>
              <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 space-y-4">
                 <div className="flex items-center gap-3"><ShieldCheck className="w-5 h-5 text-primary" /><p className="text-[10px] font-black uppercase text-primary tracking-widest">Architect Context</p></div>
                 <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider opacity-80">The orbit projects technical nodes from the `TECHNOLOGY` registry. All binary uploads are forensicially verified before stabilization.</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
