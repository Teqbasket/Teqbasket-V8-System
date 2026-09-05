'use client';

import React, { useState, useCallback } from 'react';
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
  X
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

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export default function MediaLibrary() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<any>(null);
  
  // Upload State
  const [uploadingFiles, setUploadingFiles] = useState<{ id: string; name: string; progress: number; status: 'uploading' | 'complete' | 'error' }[]>([]);
  
  const { user } = useUser();
  const { toast } = useToast();
  const { data: assets, loading } = useQueryMesh<any>('media');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !user) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Validation
      if (file.size > MAX_FILE_SIZE) {
        toast({ 
          variant: 'destructive', 
          title: 'Limit Exceeded', 
          description: `${file.name} exceeds the 5MB clinical limit.` 
        });
        continue;
      }

      const uploadId = Math.random().toString(36).slice(2);
      setUploadingFiles(prev => [...prev, { id: uploadId, name: file.name, progress: 0, status: 'uploading' }]);

      try {
        // 1. Clinical Optimization Mesh
        const optimizedBlob = await optimizeImageToWebP(file);
        
        // 2. Storage Path Resolution
        const timestamp = Date.now();
        const baseName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-z0-9.]/gi, '_').toLowerCase();
        const extension = optimizedBlob.type === 'image/webp' ? 'webp' : file.name.split('.').pop();
        const storagePath = `media/${timestamp}_${baseName}.${extension}`;
        const storageRef = ref(storage, storagePath);

        const uploadTask = uploadBytesResumable(storageRef, optimizedBlob);

        uploadTask.on('state_changed', 
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setUploadingFiles(prev => prev.map(f => f.id === uploadId ? { ...f, progress } : f));
          }, 
          (error) => {
            console.error('[MEDIA] Upload Error:', error);
            setUploadingFiles(prev => prev.map(f => f.id === uploadId ? { ...f, status: 'error' } : f));
            toast({ variant: 'destructive', title: 'Upload Failed', description: `Could not propagate ${file.name}.` });
          }, 
          async () => {
            const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
            
            // 3. Propagate Metadata to Firestore
            await addDoc(collection(db, 'media'), {
              fileName: file.name,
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

            setUploadingFiles(prev => prev.map(f => f.id === uploadId ? { ...f, status: 'complete' } : f));
            
            setTimeout(() => {
              setUploadingFiles(prev => prev.filter(f => f.id !== uploadId));
            }, 3000);
          }
        );
      } catch (err: any) {
        setUploadingFiles(prev => prev.map(f => f.id === uploadId ? { ...f, status: 'error' } : f));
        toast({ variant: 'destructive', title: 'Optimization Failed', description: err.message });
      }
    }
  };

  const handleDelete = async (asset: any) => {
    if (!confirm('Are you sure you want to clinically remove this asset from the mesh?')) return;
    
    try {
      const storageRef = ref(storage, asset.storagePath);
      await deleteObject(storageRef);
      await deleteDoc(doc(db, 'media', asset.id));

      toast({ title: 'Asset Purged', description: 'The resource has been removed from the registry.' });
      setIsDetailsOpen(false);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Deletion Failed', description: error.message });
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

  const filteredAssets = assets.filter(a => 
    a.fileName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    a.altText?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Media Mesh
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Central managed asset library for corporate propagation and content identity.
          </p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" onClick={() => setIsUploadOpen(true)} className="gap-2 shadow-xl">
            <Upload className="w-5 h-5" /> Initiate Upload
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Query Asset Registry..." 
            className="pl-12 h-12"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex bg-secondary/30 p-1.5 rounded-2xl border border-border/50">
          <button 
            onClick={() => setViewMode('grid')}
            className={cn("p-2 rounded-xl transition-all", viewMode === 'grid' ? "bg-background text-primary shadow-sm" : "text-muted-foreground")}
          >
            <Grid className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={cn("p-2 rounded-xl transition-all", viewMode === 'list' ? "bg-background text-primary shadow-sm" : "text-muted-foreground")}
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </div>

      {uploadingFiles.length > 0 && (
        <Card className="border-none glass-card bg-primary/5 border-primary/20 animate-fade-in-up">
          <CardContent className="p-6 space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
              <Loader2 className="w-3 h-3 animate-spin" /> Active Propagation Mesh
            </h4>
            <div className="space-y-3">
              {uploadingFiles.map((file) => (
                <div key={file.id} className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="truncate max-w-[200px]">{file.name}</span>
                    <span className="text-primary">{Math.round(file.progress)}%</span>
                  </div>
                  <Progress value={file.progress} className="h-1.5" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex items-center justify-center p-24">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
        </div>
      ) : filteredAssets.length === 0 ? (
        <div className="p-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] space-y-4">
          <ImageIcon className="w-16 h-16 text-muted-foreground/30 mx-auto" />
          <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">No asset nodes synchronized.</p>
          <Button variant="ghost" onClick={() => setIsUploadOpen(true)}>Initialize First Upload</Button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {filteredAssets.map((asset) => (
            <Card 
              key={asset.id} 
              className="group border-none glass-card overflow-hidden cursor-pointer hover:scale-[1.05] transition-all duration-500"
              onClick={() => { setSelectedAsset(asset); setIsDetailsOpen(true); }}
            >
              <div className="aspect-square bg-secondary/20 relative overflow-hidden">
                {asset.mimeType.startsWith('image/') ? (
                  <Image 
                    src={asset.url} 
                    alt={asset.altText} 
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-700" 
                    data-ai-hint="media asset"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <File className="w-12 h-12 text-muted-foreground/40" />
                  </div>
                )}
                <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-colors z-10" />
              </div>
              <div className="p-3">
                <p className="text-[10px] font-bold truncate tracking-tight">{asset.fileName}</p>
                <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
                  {Math.round(asset.size / 1024)} KB
                </p>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-none glass-card overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-secondary/10 border-b border-border/50">
              <tr>
                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Asset</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Attributes</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Type</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Propagated</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/20">
              {filteredAssets.map((asset) => (
                <tr key={asset.id} className="group hover:bg-secondary/10 transition-all cursor-pointer" onClick={() => { setSelectedAsset(asset); setIsDetailsOpen(true); }}>
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-secondary/20 rounded-xl overflow-hidden shrink-0 relative">
                        {asset.mimeType.startsWith('image/') ? (
                          <Image src={asset.url} alt="" fill className="object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><File className="w-5 h-5 text-muted-foreground" /></div>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold group-hover:text-primary transition-colors">{asset.fileName}</p>
                        <p className="text-[9px] font-mono text-muted-foreground">{Math.round(asset.size / 1024)} KB</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <p className="text-xs italic text-muted-foreground line-clamp-1">{asset.altText || 'No clinical alt text'}</p>
                  </td>
                  <td className="p-6">
                    <Badge variant="outline">{asset.mimeType.split('/')[1].toUpperCase()}</Badge>
                  </td>
                  <td className="p-6">
                    <span className="text-[10px] font-bold text-muted-foreground">
                      {asset.createdAt ? format(asset.createdAt.toDate(), 'MMM dd, yyyy') : 'N/A'}
                    </span>
                  </td>
                  <td className="p-6 text-right">
                    <button className="p-2 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Upload Dialog */}
      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent className="glass-card border-none rounded-[2.5rem] p-12 max-w-lg">
          <DialogHeader className="text-center space-y-4">
            <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto border border-primary/20">
              <Upload className="w-10 h-10 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight">Asset Propagation</DialogTitle>
            <DialogDescription className="text-lg font-medium">Initialize clinical local file upload to the managed storage mesh.</DialogDescription>
          </DialogHeader>
          
          <div className="py-8">
            <label className="group relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-border/50 rounded-[2rem] bg-secondary/5 hover:bg-secondary/10 hover:border-primary/30 transition-all cursor-pointer">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Plus className="w-8 h-8 text-muted-foreground mb-4 group-hover:scale-110 group-hover:text-primary transition-all" />
                <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Select Managed Resource</p>
                <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/60 mt-2">Max Size: 5MB • Auto WebP Optimization</p>
              </div>
              <input type="file" className="hidden" multiple onChange={(e) => { handleFileUpload(e); setIsUploadOpen(false); }} />
            </label>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsUploadOpen(false)} className="w-full font-black uppercase tracking-widest text-xs">Abort Operation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Asset Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="glass-card border-none rounded-[2.5rem] p-0 max-w-4xl overflow-hidden flex flex-col md:flex-row h-[80vh]">
          <div className="flex-1 bg-secondary/10 flex items-center justify-center p-8 relative">
            {selectedAsset?.mimeType.startsWith('image/') ? (
              <Image src={selectedAsset.url} width={800} height={600} className="max-w-full max-h-full object-contain shadow-2xl rounded-2xl" alt="" />
            ) : (
              <File className="w-32 h-32 text-muted-foreground/20" />
            )}
            <Button variant="outline" size="icon" onClick={() => window.open(selectedAsset.url, '_blank')} className="absolute top-6 right-6 rounded-xl">
              <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="w-full md:w-96 p-10 flex flex-col justify-between bg-card overflow-y-auto custom-scrollbar">
            <div className="space-y-8">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-black tracking-tight leading-tight">{selectedAsset?.fileName}</h3>
                  <p className="text-[10px] font-black text-primary uppercase tracking-widest mt-1">Registry Node</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsDetailsOpen(false)} className="rounded-xl"><X className="w-5 h-5" /></Button>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Alt Text (Accessibility)</label>
                  <Input 
                    value={selectedAsset?.altText || ''} 
                    onChange={e => setSelectedAsset({...selectedAsset, altText: e.target.value})}
                    placeholder="Describe this asset..."
                    className="rounded-2xl h-12"
                  />
                  <p className="text-[9px] font-bold text-muted-foreground italic ml-1">Critical for SEO and screen readers.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-secondary/10 rounded-2xl border border-border/50">
                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-1">File Type</p>
                    <p className="text-xs font-bold uppercase">{selectedAsset?.mimeType.split('/')[1]}</p>
                  </div>
                  <div className="p-4 bg-secondary/10 rounded-2xl border border-border/50">
                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-1">Size</p>
                    <p className="text-xs font-bold">{Math.round(selectedAsset?.size / 1024)} KB</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Storage Node URL</p>
                  <div className="flex gap-2">
                    <Input readOnly value={selectedAsset?.url} className="text-[10px] h-10 rounded-xl" />
                    <Button variant="secondary" size="icon" className="rounded-xl shrink-0" onClick={() => { navigator.clipboard.writeText(selectedAsset.url); toast({ title: 'URL Copied', description: 'Address stabilized in clipboard.' }); }}>
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12 flex gap-3">
              <Button variant="destructive" onClick={() => handleDelete(selectedAsset)} className="flex-1 rounded-2xl gap-2 text-[10px] font-black uppercase tracking-widest">
                <Trash2 className="w-4 h-4" /> Purge Asset
              </Button>
              <Button onClick={handleUpdateAlt} className="flex-1 rounded-2xl gap-2 text-[10px] font-black uppercase tracking-widest shadow-lg">
                <CheckCircle2 className="w-4 h-4" /> Stabilize
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
