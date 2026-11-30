'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Save, 
  Loader2, 
  Target, 
  ShieldCheck, 
  Zap, 
  Type, 
  Palette, 
  ImageIcon, 
  Upload, 
  Globe, 
  Plus, 
  History, 
  Users, 
  ChevronRight,
  Eye,
  RefreshCcw,
  Monitor,
  Layout,
  Briefcase,
  ExternalLink,
  ArrowLeft,
  Settings2,
  MonitorCheck,
  CheckCircle2,
  X,
  FileText,
  Layers,
  Code,
  Heart,
  TrendingUp,
  Trophy,
  Scale,
  Video,
  PlayCircle,
  Pause,
  Play,
  Film,
  RotateCcw,
  Link as LinkIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
import { stabilizeManagedNode } from '@/app/actions/cms-management';
import { 
  propagateMediaToRemote, 
  checkRemoteCapacity, 
  propagateChunkToRemote,
  verifyRemoteFile
} from '@/app/actions/media-ops';
import { getRemoteStorageConfig } from '@/app/actions/remote-storage-management';
import { normalizeStorageUrl, constructRemoteUrl } from '@/lib/media-utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { cn } from '@/lib/utils';
import TeamPage from '@/app/team/page';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { optimizeImageToWebP } from '@/lib/image-optimization';
import { doc, updateDoc, serverTimestamp, where, limit } from 'firebase/firestore';
import { db } from '@/core/firebase/client';

// Technical Constants for Chunked Mesh
const MAX_VIDEO_SIZE = 100 * 1024 * 1024 * 1024; // 100GB Node Boundary
const CHUNK_SIZE = 5 * 1024 * 1024; // 5MB Slice

const ICON_OPTIONS = [
  { id: 'Users', icon: Users },
  { id: 'ShieldCheck', icon: ShieldCheck },
  { id: 'Heart', icon: Heart },
  { id: 'TrendingUp', icon: TrendingUp },
  { id: 'Trophy', icon: Trophy },
  { id: 'Target', icon: Target },
  { id: 'Zap', icon: Zap },
  { id: 'Scale', icon: Scale },
  { id: 'Briefcase', icon: Briefcase }
];

const ICON_MAP: Record<string, any> = Object.fromEntries(ICON_OPTIONS.map(i => [i.id, i.icon]));

/**
 * APN Team Architect - STABILIZED v2.0
 * 
 * High-fidelity command node for the corporate team discovery mesh.
 * Orchestrates page narrative, culture atmosphere, and personnel profiles.
 * HARDENED: Implements 100GB verification handshake to resolve Stream Resolution errors.
 */
export default function TeamArchitect() {
  const { toast } = useToast();
  const { user } = useUser();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState('hero');
  const [isSaving, setIsSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  
  // Large Video State Mesh
  const [videoUploadState, setVideoUploadState] = useState<{
    status: 'IDLE' | 'VERIFYING' | 'UPLOADING' | 'PAUSED' | 'FINALIZING' | 'ERROR';
    progress: number;
    uploadId: string;
    nextChunk: number;
    totalChunks: number;
    error?: string;
  }>({ status: 'IDLE', progress: 0, uploadId: '', nextChunk: 0, totalChunks: 0 });

  const activeUploadRef = useRef<boolean>(false);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);

  // Registry Sync: Page Configuration
  const { data: configNodes, loading: loadingConfig } = useQueryMesh<any>(
    'managed_content',
    [where('category', '==', 'TEAM'), where('status', '==', 'published'), limit(1)]
  );

  const teamNode = configNodes[0];

  const [form, setForm] = useState<any>({
    id: '',
    teamHero: { badge: 'OUR PEOPLE. OUR STRENGTH.', title: '', subtitle: '' },
    teamStats: [],
    teamCulture: { title: 'Our Culture', subtitle: '...', image: '', values: [] },
    backgroundConfig: { type: 'gradient', imageUrl: '', showDots: true, overlayOpacity: 0.4 },
    teamStoryVideo: ''
  });

  useEffect(() => {
    if (teamNode) {
      setForm({
        ...form,
        id: teamNode.id,
        ...teamNode.metadata
      });
    }
  }, [teamNode]);

  // --- CHUNKED UPLOAD LOGIC ---

  const handleLargeVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (file.size > MAX_VIDEO_SIZE) {
      toast({ variant: 'destructive', title: 'Scale Violation', description: 'Video node exceeds 100GB technical boundary.' });
      return;
    }

    // 1. Capacity Handshake
    setVideoUploadState(prev => ({ ...prev, status: 'VERIFYING', progress: 0 }));
    const capacityCheck = await checkRemoteCapacity(file.size);
    if (!capacityCheck.success) {
      setVideoUploadState(prev => ({ ...prev, status: 'ERROR', error: 'Anomaly: Storage Capacity Reached or Restricted.' }));
      toast({ variant: 'destructive', title: 'Infrastructure Conflict', description: capacityCheck.error });
      return;
    }

    // 2. Initialize Ingestion Mesh
    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
    const uploadId = `apn_vid_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    
    setVideoUploadState({
      status: 'UPLOADING',
      progress: 0,
      uploadId,
      nextChunk: 0,
      totalChunks
    });

    activeUploadRef.current = true;
    processChunks(file, uploadId, 0, totalChunks);
  };

  const processChunks = async (file: File, uploadId: string, startIndex: number, total: number) => {
    for (let i = startIndex; i < total; i++) {
      if (!activeUploadRef.current) return; 

      const start = i * CHUNK_SIZE;
      const end = Math.min(file.size, start + CHUNK_SIZE);
      const chunk = file.slice(start, end);

      try {
        await propagateChunkToRemote(chunk, {
          uploadId,
          index: i,
          total,
          fileName: file.name,
          category: 'TEAM'
        });

        const progress = Math.round(((i + 1) / total) * 100);
        setVideoUploadState(prev => ({ ...prev, nextChunk: i + 1, progress }));

        // 3. Terminus Handshake
        if (i === total - 1) {
          finalizeLargeUpload(uploadId, file.name);
        }
      } catch (err: any) {
        activeUploadRef.current = false;
        setVideoUploadState(prev => ({ ...prev, status: 'ERROR', error: 'Anomaly: Chunk Handshake Rejected (400)' }));
        toast({ variant: 'destructive', title: 'Propagation Anomaly', description: 'Anomaly: Chunk Handshake Rejected (400)' });
        return;
      }
    }
  };

  const finalizeLargeUpload = async (uploadId: string, fileName: string) => {
    setVideoUploadState(prev => ({ ...prev, status: 'FINALIZING' }));
    
    try {
      const storageRes = await getRemoteStorageConfig();
      const config = storageRes.data;
      if (!config?.publicBaseUrl) throw new Error('Missing storage configuration.');

      const finalUrl = constructRemoteUrl(config.publicBaseUrl, `public/uploads/team/${fileName}`);
      
      // 1. Forensic Verification: Ensure file exists before updating registry
      const isReachable = await verifyRemoteFile(finalUrl);
      if (!isReachable) {
         throw new Error('Anomaly: Binary node not resolved at reconstructed endpoint.');
      }

      setForm((f: any) => ({ ...f, teamStoryVideo: finalUrl }));
      
      // 2. Real-time Firestore sync
      const targetId = form.id || teamNode?.id;
      if (targetId && db) {
         const docRef = doc(db, 'managed_content', targetId);
         await updateDoc(docRef, {
            'metadata.teamStoryVideo': finalUrl,
            updatedAt: serverTimestamp()
         });
      }

      setVideoUploadState(prev => ({ ...prev, status: 'IDLE', progress: 100 }));
      toast({ title: 'Discovery Mesh Stabilized', description: 'New team story video is now live.' });
    } catch (e: any) {
       setVideoUploadState(prev => ({ ...prev, status: 'ERROR', error: e.message }));
       toast({ variant: 'destructive', title: 'Finalization Failed', description: e.message });
    }
  };

  const handleTogglePause = () => {
    if (videoUploadState.status === 'ERROR') {
       // Automatic retry protocol
       setVideoUploadState(prev => ({ ...prev, status: 'UPLOADING' }));
       activeUploadRef.current = true;
    } else {
       activeUploadRef.current = !activeUploadRef.current;
       setVideoUploadState(prev => ({ ...prev, status: activeUploadRef.current ? 'UPLOADING' : 'PAUSED' }));
    }
    
    if (activeUploadRef.current && videoInputRef.current?.files?.[0]) {
       const file = videoInputRef.current.files[0];
       processChunks(file, videoUploadState.uploadId, videoUploadState.nextChunk, videoUploadState.totalChunks);
    }
  };

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>, path: string) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadProgress(prev => ({ ...prev, [path]: 1 }));
    const formData = new FormData();
    formData.append('file', file);
    try {
      const result = await propagateMediaToRemote(formData, 'BRANDING');
      if (result.success && result.url) {
        const keys = path.split('.');
        setForm((prev: any) => {
          const next = { ...prev };
          let current = next;
          for (let i = 0; i < keys.length - 1; i++) current = current[keys[i]];
          current[keys[keys.length - 1]] = result.url;
          return next;
        });
        toast({ title: "Visual Node Stabilized" });
      }
    } finally { setUploadProgress(prev => ({ ...prev, [path]: 0 })); }
  };

  const handleSaveConfig = async () => {
    if (!user || !canManage) return;
    setIsSaving(true);
    try {
      const result = await stabilizeManagedNode({
        id: form.id || teamNode?.id,
        title: 'Team Page Configuration',
        category: 'TEAM',
        status: 'published',
        metadata: { ...form }
      });
      if (result.success) toast({ title: "Registry Synchronized" });
    } finally { setIsSaving(false); }
  };

  if (loadingConfig && !teamNode) return <div className="p-24 flex justify-center"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;

  return (
    <div className="space-y-10 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9] uppercase">Team Architect</h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">Orchestrate the corporate identity mesh and resumable video discovery.</p>
        </div>
        <Button onClick={handleSaveConfig} disabled={isSaving || videoUploadState.status === 'UPLOADING'} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
          {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
          Stabilize Page
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        <div className="xl:col-span-7 space-y-8">
           <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="bg-secondary/30 p-1.5 rounded-2xl h-auto flex flex-wrap border border-border/50">
                 <TabsTrigger value="hero" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Monitor className="w-4 h-4" /> Hero</TabsTrigger>
                 <TabsTrigger value="video" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Video className="w-4 h-4" /> Team Story</TabsTrigger>
                 <TabsTrigger value="atmosphere" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Palette className="w-4 h-4" /> Atmosphere</TabsTrigger>
              </TabsList>

              <div className="mt-8">
                 <TabsContent value="hero" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-8">
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Hero Badge</Label><Input value={form.teamHero?.badge || ''} onChange={e => setForm({...form, teamHero: {...form.teamHero, badge: e.target.value}})} /></div>
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Main Heading</Label><Textarea value={form.teamHero?.title || ''} onChange={e => setForm({...form, teamHero: {...form.teamHero, title: e.target.value}})} className="text-xl font-black" /></div>
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Hero Subtitle</Label><Textarea value={form.teamHero?.subtitle || ''} onChange={e => setForm({...form, teamHero: {...form.teamHero, subtitle: e.target.value}})} /></div>
                    </Card>
                 </TabsContent>

                 <TabsContent value="video" className="space-y-10 mt-0 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-10">
                       <div className="space-y-4">
                          <Label className="text-[10px] font-black uppercase text-primary ml-1">Remote Video URL</Label>
                          <div className="relative group">
                             <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40 group-focus-within:text-primary transition-colors" />
                             <Input 
                                placeholder="https://your-cdn.com/video.mp4" 
                                value={form.teamStoryVideo || ''} 
                                onChange={e => setForm({...form, teamStoryVideo: e.target.value})} 
                                className="h-12 pl-12 rounded-xl bg-secondary/5 font-mono text-xs" 
                             />
                          </div>
                          <p className="text-[8px] font-bold text-muted-foreground uppercase ml-1 opacity-60 italic">
                             Manually enter a technical endpoint or use the high-fidelity ingestion mesh below.
                          </p>
                       </div>

                       <div className="h-px w-full bg-border/20" />

                       <div className="flex flex-col md:flex-row items-center gap-10">
                          <div className="relative group shrink-0">
                             <div className="w-48 h-32 rounded-[2rem] bg-slate-900 border-4 border-background flex items-center justify-center overflow-hidden shadow-2xl relative">
                                {form.teamStoryVideo ? <div className="absolute inset-0 flex items-center justify-center bg-primary/10"><PlayCircle className="w-12 h-12 text-white" /></div> : <Video className="w-10 h-10 text-white/10" />}
                                {videoUploadState.status !== 'IDLE' && (
                                   <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center p-4">
                                      <Loader2 className={cn("w-8 h-8 text-primary mb-2", videoUploadState.status === 'UPLOADING' && "animate-spin")} />
                                      <span className="text-[10px] font-black text-primary">{videoUploadState.progress}%</span>
                                   </div>
                                )}
                             </div>
                             {videoUploadState.status === 'IDLE' && (
                               <button onClick={() => videoInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-3 bg-primary text-white rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all"><Upload className="w-4 h-4" /></button>
                             )}
                             <input ref={videoInputRef} type="file" className="hidden" accept="video/*" onChange={handleLargeVideoUpload} />
                          </div>
                          <div className="flex-1 space-y-3">
                             <div className="flex items-center gap-3">
                                <h3 className="text-xl font-black uppercase tracking-tight">Technical Narrative Video</h3>
                                <Badge variant="outline" className="text-[7px] font-black border-primary/20 text-primary">SCALE: 100GB</Badge>
                             </div>
                             <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                                Resumable chunked propagation for high-fidelity discovery. Current video remains active until verification terminus.
                             </p>
                             
                             {videoUploadState.status !== 'IDLE' && (
                               <div className="flex items-center gap-4 pt-4 animate-fade-in-up">
                                  <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                                     <div className="h-full bg-primary transition-all duration-500" style={{ width: `${videoUploadState.progress}%` }} />
                                  </div>
                                  <div className="flex gap-2">
                                     {(videoUploadState.status === 'UPLOADING' || videoUploadState.status === 'PAUSED') && (
                                       <Button variant="outline" size="sm" onClick={handleTogglePause} className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest">
                                          {videoUploadState.status === 'PAUSED' ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                                          {videoUploadState.status === 'PAUSED' ? 'Resume' : 'Pause'}
                                       </Button>
                                     )}
                                     {videoUploadState.status === 'ERROR' && (
                                       <Button variant="destructive" size="sm" onClick={handleTogglePause} className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest">
                                          <RotateCcw className="w-3 h-3" /> Retry Handshake
                                       </Button>
                                     )}
                                  </div>
                               </div>
                             )}
                             {videoUploadState.status === 'ERROR' && (
                                <p className="text-[10px] font-bold text-destructive uppercase tracking-widest mt-2">{videoUploadState.error}</p>
                             )}
                          </div>
                       </div>

                       {form.teamStoryVideo && (
                         <div className="p-6 bg-secondary/5 rounded-2xl border border-border/50 flex items-center justify-between group">
                            <div className="flex items-center gap-4">
                               <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center"><CheckCircle2 className="w-5 h-5 text-primary" /></div>
                               <div className="min-w-0"><p className="text-[10px] font-black uppercase text-muted-foreground opacity-60">Verified Registry Node</p><p className="text-xs font-mono font-bold truncate max-w-[300px]">{form.teamStoryVideo}</p></div>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => window.open(form.teamStoryVideo, '_blank')} className="rounded-xl"><ExternalLink className="w-4 h-4" /></Button>
                         </div>
                       )}
                    </Card>
                 </TabsContent>

                 <TabsContent value="atmosphere" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-12">
                       <div className="space-y-4">
                          <Label className="text-[10px] font-black uppercase text-primary ml-1">Atmospheric visual</Label>
                          <div className="flex items-center gap-6 p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                             <div className="relative shrink-0">
                                <div className="w-24 h-24 bg-background rounded-2xl border-border/50 overflow-hidden shrink-0 flex items-center justify-center shadow-inner">
                                   {form.backgroundConfig?.imageUrl ? <img src={normalizeStorageUrl(form.backgroundConfig.imageUrl)} className="w-full h-full object-cover" /> : <ImageIcon className="w-8 h-8 text-muted-foreground/20" />}
                                </div>
                                <Button variant="outline" size="sm" onClick={() => bgInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-2.5 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all"><Upload className="w-3.5 h-3.5" /></Button>
                                <input ref={bgInputRef} type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'backgroundConfig.imageUrl')} />
                             </div>
                             <div className="flex-1 space-y-1"><p className="text-sm font-black uppercase">Registry Background</p><p className="text-[9px] font-medium text-muted-foreground uppercase leading-relaxed tracking-wider opacity-60">High-fidelity binary node for the team section atmosphere.</p></div>
                          </div>
                       </div>
                    </Card>
                 </TabsContent>
              </div>
           </Tabs>
        </div>

        <div className="xl:col-span-5 space-y-8">
           <div className="sticky top-24 space-y-8">
              <div className="flex items-center justify-between px-2"><h3 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-3"><Eye className="w-4 h-4" /> Live Projection</h3><StatusIndicator status={hasPermission(APN_PERMISSIONS.CMS_MANAGE) ? "success" : "pending"} label="Active Sync" showDot /></div>
              <div className="p-1 rounded-[3.5rem] bg-secondary/10 border-2 border-border/30 overflow-hidden shadow-3xl"><div className="bg-background rounded-[3.4rem] overflow-hidden scale-[0.45] origin-top h-[1200px] -mb-[650px] pointer-events-none select-none"><TeamPage dataOverride={form} /></div></div>
              <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 space-y-4"><div className="flex items-center gap-3"><ShieldCheck className="w-5 h-5 text-primary" /><p className="text-[10px] font-black uppercase text-primary tracking-widest">Calibration Context</p></div><p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider opacity-80">The preview projections mirror the final stabilized output as seen in the public registry. All edits are temporarily staged until finalization.</p></div>
           </div>
        </div>
      </div>
    </div>
  );
}

