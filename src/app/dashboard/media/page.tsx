'use client';

import React, { useState, useRef, useMemo } from 'react';
import Image from 'next/image';
import { 
  Image as ImageIcon, 
  Upload, 
  Search, 
  Plus, 
  Grid, 
  List, 
  File, 
  Trash2, 
  Edit3, 
  Info,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Copy,
  ExternalLink,
  X,
  RotateCcw,
  ShieldAlert,
  FileSearch,
  HardDrive
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { storage, db } from '@/core/firebase/client';
import { 
  ref, 
  uploadBytesResumable, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { 
  collection, 
  addDoc, 
  serverTimestamp, 
  doc, 
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { optimizeImageToWebP } from '@/lib/image-optimization';

/**
 * APN Media Hub - HIGH-FIDELITY PROPAGATION v11.4
 * 
 * Hardened for immediate discovery and background synchronization.
 * Features clinical local previews, progress stabilization, and failure recovery.
 */

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB clinical limit

interface QueuedFile {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  size: number;
  type: string;
  progress: number;
  status: 'pending' | 'uploading' | 'complete' | 'error';
  errorMessage?: string;
}

export default function MediaLibrary() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<any>(null);
  
  // High-Fidelity Queuing Mesh
  const [queuedFiles, setQueuedFiles] = useState<QueuedFile[]>([]);
  
  const { user } = useUser();
  const { toast } = useToast();
  const { data: assets, loading } = useQueryMesh<any>('media');

  const executeUpload = async (queuedFile: QueuedFile) => {
    if (!user) return;

    // Update status to uploading and initialize progress at 1% for visual heartbeat
    setQueuedFiles(prev => prev.map(f => f.id === queuedFile.id ? { ...f, status: 'uploading', progress: 1 } : f));

    try {
      // 1. Clinical Optimization Mesh
      const optimizedBlob = await optimizeImageToWebP(queuedFile.file);
      
      // 2. Storage Path Resolution
      const timestamp = Date.now();
      const baseName = queuedFile.name.replace(/\.[^/.]+$/, "").replace(/[^a-z0-9.]/gi, '_').toLowerCase();
      const extension = optimizedBlob.type === 'image/webp' ? 'webp' : queuedFile.file.name.split('.').pop();
      const storagePath = `media/${timestamp}_${baseName}.${extension}`;
      const storageRef = ref(storage, storagePath);

      const uploadTask = uploadBytesResumable(storageRef, optimizedBlob);

      uploadTask.on('state_changed', 
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setQueuedFiles(prev => prev.map(f => f.id === queuedFile.id ? { ...f, progress: Math.max(progress, 1) } : f));
        }, 
        (error) => {
          console.error('[MEDIA] Upload Error:', error);
          setQueuedFiles(prev => prev.map(f => f.id === queuedFile.id ? { ...f, status: 'error', errorMessage: error.message } : f));
          toast({ variant: 'destructive', title: 'Propagation Failed', description: `Could not sync ${queuedFile.name}.` });
        }, 
        async () => {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          
          // 3. Propagate Metadata to Firestore Registry
          await addDoc(collection(db, 'media'), {
            fileName: queuedFile.name,
            storagePath,
            url: downloadUrl,
            mimeType: optimizedBlob.type,
            size: optimizedBlob.size,
            altText: '',
            uploadedBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            isDeleted: false
          });

          // 4. Mark complete and schedule for removal from queue
          setQueuedFiles(prev => prev.map(f => f.id === queuedFile.id ? { ...f, status: 'complete', progress: 100 } : f));
          
          setTimeout(() => {
            setQueuedFiles(prev => {
              const current = prev.find(f => f.id === queuedFile.id);
              if (current?.previewUrl) URL.revokeObjectURL(current.previewUrl);
              return prev.filter(f => f.id !== queuedFile.id);
            });
          }, 2000);
        }
      );
    } catch (err: any) {
      setQueuedFiles(prev => prev.map(f => f.id === queuedFile.id ? { ...f, status: 'error', errorMessage: err.message } : f));
      toast({ variant: 'destructive', title: 'Optimization Failed', description: err.message });
    }
  };

  const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !user) return;

    const newQueuedItems: QueuedFile[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (file.size > MAX_FILE_SIZE) {
        toast({ 
          variant: 'destructive', 
          title: 'Scale Violation', 
          description: `${file.name} exceeds the 10MB registry limit.` 
        });
        continue;
      }

      const id = Math.random().toString(36).slice(2);
      const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : '';
      
      const item: QueuedFile = {
        id,
        file,
        previewUrl,
        name: file.name,
        size: file.size,
        type: file.type,
        progress: 0,
        status: 'pending'
      };

      newQueuedItems.push(item);
    }

    setQueuedFiles(prev => [...prev, ...newQueuedItems]);
    
    // Auto-trigger propagation for all new items
    newQueuedItems.forEach(item => executeUpload(item));
    setIsUploadOpen(false);
  };

  const handleRetry = (queuedFile: QueuedFile) => {
    executeUpload(queuedFile);
  };

  const handleCancelQueued = (id: string) => {
    setQueuedFiles(prev => {
      const item = prev.find(f => f.id === id);
      if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
      return prev.filter(f => f.id !== id);
    });
  };

  const handleDelete = async (asset: any) => {
    if (!confirm('Are you sure you want to clinically remove this asset from the mesh? This is immutable.')) return;
    
    try {
      const storageRef = ref(storage, asset.storagePath);
      await deleteObject(storageRef);
      await deleteDoc(doc(db, 'media', asset.id));

      toast({ title: 'Asset Purged', description: 'The resource has been removed from the registry.' });
      setIsDetailsOpen(false);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Purge Failed', description: error.message });
    }
  };

  const handleUpdateAlt = async () => {
    if (!selectedAsset) return;
    try {
      await updateDoc(doc(db, 'media', selectedAsset.id), {
        altText: selectedAsset.altText,
        updatedAt: serverTimestamp()
      });
      toast({ title: 'Metadata Stabilized', description: 'Resource attributes updated successfully.' });
      setIsDetailsOpen(false);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Sync Failed', description: error.message });
    }
  };

  const filteredAssets = useMemo(() => {
    return assets.filter(a => 
      a.fileName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      a.altText?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [assets, searchQuery]);

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9] font-headline uppercase">
            Media Mesh
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Central managed asset library for corporate propagation and content identity.
          </p>
        </div>
        <div className="flex gap-4">
          <Button onClick={() => setIsUploadOpen(true)} className="gap-3 h-14 px-8 rounded-2xl shadow-2xl bg-primary text-white font-black uppercase text-xs tracking-widest group">
            <Upload className="w-5 h-5 group-hover:scale-110 transition-transform" /> 
            Initiate Handshake
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary opacity-60" />
          <Input 
            placeholder="Query Asset Registry..." 
            className="pl-12 h-12 rounded-2xl bg-background border-border/50 font-bold text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm">
          <button 
            onClick={() => setViewMode('grid')}
            className={cn("p-2.5 rounded-xl transition-all", viewMode === 'grid' ? "bg-background text-primary shadow-lg scale-105" : "text-muted-foreground hover:text-foreground")}
          >
            <Grid className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={cn("p-2.5 rounded-xl transition-all", viewMode === 'list' ? "bg-background text-primary shadow-lg scale-105" : "text-muted-foreground hover:text-foreground")}
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* --- ACTIVE PROPAGATION MESH (QUEUE) --- */}
      {queuedFiles.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in-up">
          {queuedFiles.map((qf) => (
            <Card key={qf.id} className={cn(
              "border-none glass-card relative overflow-hidden transition-all duration-500",
              qf.status === 'error' ? "border-l-4 border-destructive bg-destructive/5" : "border-l-4 border-primary bg-primary/5"
            )}>
              <CardContent className="p-6">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 bg-background rounded-xl overflow-hidden shrink-0 border border-border/50 relative shadow-inner">
                    {qf.previewUrl ? (
                      <Image src={qf.previewUrl} alt="" fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center opacity-40"><File className="w-6 h-6" /></div>
                    )}
                    {qf.status === 'uploading' && (
                      <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                        <Loader2 className="w-5 h-5 animate-spin text-primary" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex justify-between items-start">
                      <p className="font-black text-xs truncate uppercase tracking-tight">{qf.name}</p>
                      <button onClick={() => handleCancelQueued(qf.id)} className="text-muted-foreground hover:text-destructive transition-colors"><X className="w-3.5 h-3.5" /></button>
                    </div>
                    <div className="flex items-center gap-3 text-[9px] font-black uppercase text-muted-foreground/60 tracking-widest">
                       <span>{Math.round(qf.size / 1024)} KB</span>
                       <span>•</span>
                       <span className={cn(qf.status === 'error' ? "text-destructive" : "text-primary")}>{qf.status}</span>
                    </div>
                    <div className="pt-2">
                       <Progress value={qf.progress} className={cn("h-1", qf.status === 'error' && "[&>div]:bg-destructive")} />
                    </div>
                  </div>
                </div>
                {qf.status === 'error' && (
                  <div className="mt-4 pt-4 border-t border-destructive/10 flex items-center justify-between">
                     <p className="text-[8px] font-black text-destructive uppercase tracking-widest truncate max-w-[150px]">{qf.errorMessage || 'Technical Failure'}</p>
                     <Button variant="ghost" size="sm" onClick={() => handleRetry(qf)} className="h-7 text-[8px] font-black uppercase tracking-widest gap-1.5 hover:bg-destructive/10 text-destructive rounded-lg">
                        <RotateCcw className="w-3 h-3" /> Retry Handshake
                     </Button>
                  </div>
                )}
                {qf.status === 'complete' && (
                   <div className="absolute top-2 right-2 bg-green-500 rounded-full p-0.5 shadow-lg">
                      <CheckCircle2 className="w-3 h-3 text-white" />
                   </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* --- MAIN ASSET GRID/LIST MESH --- */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-32 space-y-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">Registry Synchronizing...</p>
        </div>
      ) : filteredAssets.length === 0 ? (
        <EmptyState 
          icon={HardDrive} 
          title="Registry Quiescent" 
          description="No asset nodes were resolved for the current query parameters." 
          actionLabel="Initialize First Upload"
          onAction={() => setIsUploadOpen(true)}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {filteredAssets.map((asset) => (
            <Card 
              key={asset.id} 
              className="group border-none glass-card overflow-hidden cursor-pointer hover:scale-[1.05] transition-all duration-500 shadow-xl"
              onClick={() => { setSelectedAsset(asset); setIsDetailsOpen(true); }}
            >
              <div className="aspect-square bg-secondary/20 relative overflow-hidden">
                {asset.mimeType.startsWith('image/') ? (
                  <Image 
                    src={asset.url} 
                    alt={asset.altText || ''} 
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-1000" 
                    data-ai-hint="media asset"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary/5">
                    <FileSearch className="w-10 h-10 text-primary/30" />
                  </div>
                )}
                <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/5 transition-colors z-10" />
              </div>
              <div className="p-4 border-t border-border/10 bg-background/50">
                <p className="text-[10px] font-black truncate tracking-tight uppercase leading-tight">{asset.fileName}</p>
                <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/60 mt-1">
                  {Math.round(asset.size / 1024)} KB • {asset.mimeType.split('/')[1]?.toUpperCase()}
                </p>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-none glass-card overflow-hidden">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left">
              <thead className="bg-secondary/10 border-b border-border/50">
                <tr>
                  <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Asset Node</th>
                  <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Clinical Alt Text</th>
                  <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">MIME Node</th>
                  <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Synchronized</th>
                  <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/20">
                {filteredAssets.map((asset) => (
                  <tr key={asset.id} className="group hover:bg-primary/[0.02] transition-all cursor-pointer" onClick={() => { setSelectedAsset(asset); setIsDetailsOpen(true); }}>
                    <td className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-secondary/20 rounded-xl overflow-hidden shrink-0 relative border border-border/50">
                          {asset.mimeType.startsWith('image/') ? (
                            <Image src={asset.url} alt="" fill className="object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-primary/5"><File className="w-6 h-6 text-primary/40" /></div>
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-black group-hover:text-primary transition-colors leading-tight">{asset.fileName}</p>
                          <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mt-1">{Math.round(asset.size / 1024)} KB</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <p className="text-xs font-medium text-muted-foreground line-clamp-1 italic">{asset.altText || 'No clinical narrative established'}</p>
                    </td>
                    <td className="p-6">
                      <Badge variant="outline" className="bg-secondary/10 text-[8px] font-black tracking-widest">{asset.mimeType.split('/')[1]?.toUpperCase() || 'FILE'}</Badge>
                    </td>
                    <td className="p-6">
                      <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">
                        {asset.createdAt ? format(asset.createdAt.toDate(), 'MMM dd, yyyy') : 'Recently'}
                      </span>
                    </td>
                    <td className="p-6 text-right">
                       <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl"><Edit3 className="w-4 h-4" /></Button>
                         <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-destructive hover:bg-destructive/10"><Trash2 className="w-4 h-4" /></Button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Upload Gate Dialog */}
      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent className="glass-card border-none rounded-[3rem] p-12 max-w-lg">
          <DialogHeader className="text-center space-y-4">
            <div className="w-20 h-20 bg-primary/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-primary/20 shadow-inner">
              <Upload className="w-10 h-10 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight uppercase">Registry Intake</DialogTitle>
            <DialogDescription className="text-lg font-medium">Initialize clinical local file upload to the managed storage mesh.</DialogDescription>
          </DialogHeader>
          
          <div className="py-8">
            <label className="group relative flex flex-col items-center justify-center w-full h-56 border-2 border-dashed border-border/50 rounded-[3rem] bg-secondary/5 hover:bg-secondary/10 hover:border-primary/30 transition-all cursor-pointer">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Plus className="w-10 h-10 text-muted-foreground mb-4 group-hover:scale-110 group-hover:text-primary transition-all duration-500" />
                <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Select Managed Resource</p>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/40 mt-3">Registry Limit: 10MB • Auto WebP Sync</p>
              </div>
              <input type="file" className="hidden" multiple onChange={handleFileSelection} />
            </label>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsUploadOpen(false)} className="w-full h-12 font-black uppercase tracking-widest text-[10px] rounded-2xl">Abort Protocol</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Asset Inspection Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="glass-card border-none rounded-[3rem] p-0 max-w-5xl overflow-hidden flex flex-col md:flex-row h-[85vh] shadow-[0_50px_100px_rgba(0,0,0,0.4)]">
          <div className="flex-1 bg-secondary/10 flex items-center justify-center p-8 md:p-16 relative">
            {selectedAsset?.mimeType.startsWith('image/') ? (
              <div className="relative w-full h-full">
                <Image src={selectedAsset.url} fill className="object-contain drop-shadow-2xl" alt="" unoptimized />
              </div>
            ) : (
              <FileSearch className="w-32 h-32 text-primary/10" />
            )}
            <Button variant="outline" size="icon" onClick={() => window.open(selectedAsset.url, '_blank')} className="absolute top-8 right-8 rounded-2xl h-12 w-12 bg-background/80 backdrop-blur-md shadow-xl">
              <ExternalLink className="w-5 h-5" />
            </Button>
          </div>
          
          <div className="w-full md:w-[400px] p-10 flex flex-col justify-between bg-card border-l border-border/30 overflow-y-auto custom-scrollbar">
            <div className="space-y-10">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h3 className="text-2xl font-black tracking-tight leading-none uppercase truncate max-w-[280px]">{selectedAsset?.fileName}</h3>
                  <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black text-[8px] tracking-[0.2em] mt-2">REGISTRY NODE</Badge>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsDetailsOpen(false)} className="rounded-xl h-10 w-10 shrink-0"><X className="w-6 h-6" /></Button>
              </div>

              <div className="space-y-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Clinical Narrative (Alt Text)</label>
                  <Textarea 
                    value={selectedAsset?.altText || ''} 
                    onChange={e => setSelectedAsset({...selectedAsset, altText: e.target.value})}
                    placeholder="Describe this technical asset for SEO mesh..."
                    className="rounded-2xl min-h-[100px] bg-secondary/5 border-border/50 text-xs font-medium"
                  />
                  <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest ml-1 opacity-60">Mandatory for global discovery compliance.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-5 bg-secondary/5 rounded-2xl border border-border/30">
                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-1">MIME Type</p>
                    <p className="text-xs font-black uppercase tracking-tight">{selectedAsset?.mimeType.split('/')[1]}</p>
                  </div>
                  <div className="p-5 bg-secondary/5 rounded-2xl border border-border/30">
                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-1">Binary Weight</p>
                    <p className="text-xs font-black">{Math.round(selectedAsset?.size / 1024)} KB</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Registry Storage Link</p>
                  <div className="flex gap-2">
                    <Input readOnly value={selectedAsset?.url} className="text-[10px] h-10 rounded-xl bg-secondary/5 border-border/40 font-mono truncate" />
                    <Button variant="secondary" size="icon" className="rounded-xl shrink-0 h-10 w-10 shadow-lg" onClick={() => { navigator.clipboard.writeText(selectedAsset.url); toast({ title: 'Registry URL Copied' }); }}>
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Stabilized On</p>
                  <p className="text-xs font-bold px-1">{selectedAsset?.createdAt ? format(selectedAsset.createdAt.toDate(), 'EEEE, MMMM dd, yyyy • HH:mm:ss O') : 'Live Node'}</p>
                </div>
              </div>
            </div>

            <div className="mt-16 flex flex-col sm:flex-row gap-4">
              <Button variant="destructive" onClick={() => handleDelete(selectedAsset)} className="flex-1 h-12 rounded-xl gap-2 text-[10px] font-black uppercase tracking-widest shadow-xl">
                <Trash2 className="w-4 h-4" /> Purge Asset
              </Button>
              <Button onClick={handleUpdateAlt} className="flex-1 h-12 rounded-xl gap-2 text-[10px] font-black uppercase tracking-widest shadow-2xl bg-primary">
                <ShieldCheck className="w-4 h-4" /> Stabilize Metadata
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
