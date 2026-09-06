
'use client';

import React, { useState, useRef, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { 
  FolderPlus, 
  Upload, 
  Search, 
  Plus, 
  Grid, 
  List, 
  File, 
  Trash2, 
  Edit3, 
  ChevronRight,
  Loader2,
  X,
  RotateCcw,
  ShieldAlert,
  FileSearch,
  HardDrive,
  Folder,
  ChevronLeft,
  Move,
  MoreVertical,
  Download,
  Copy,
  FolderOpen,
  LayoutGrid,
  Users,
  ShieldCheck,
  Lock,
  Share2,
  UserPlus
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/core/firebase/client';
import { 
  doc, 
  deleteDoc,
  where
} from 'firebase/firestore';
import { 
  propagateMediaToRemote, 
  stabilizeFolder, 
  moveAssetNode, 
  purgeFolder,
  shareAssetNode,
  revokeAssetAccess
} from '@/app/actions/media-ops';
import { cn } from '@/lib/utils';
import { ALL_APN_ROLES } from '@/core/security/permissions';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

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

export default function MediaExplorer() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false);
  const [isMoveDialogOpen, setIsMoveDialogOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  
  const [selectedAsset, setSelectedAsset] = useState<any>(null);
  const [movingNode, setMovingNode] = useState<{ id: string; type: 'FILE' | 'FOLDER' } | null>(null);
  const [sharingNode, setSharingNode] = useState<{ id: string; type: 'FILE' | 'FOLDER'; data: any } | null>(null);
  
  const [folderName, setFolderName] = useState('');
  const [queuedFiles, setQueuedFiles] = useState<QueuedFile[]>([]);
  
  const [shareConfig, setShareConfig] = useState({ uid: '', role: '' });
  const [isProcessing, setIsProcessing] = useState(false);

  const { user } = useUser();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  const isExecutive = profile?.roles?.some((r: string) => ['OWNER', 'SUPER_ADMIN', 'CEO', 'CTO', 'COO', 'CFO'].includes(r));

  // --- IDENTITY-BOUND REGISTRY SYNCHRONIZATION MESH ---
  // High-level roles see all. Limited roles only see what they own or what is shared with them.
  const folderConstraints = useMemo(() => {
    const base = [where('parentId', '==', currentFolderId)];
    if (permissionsLoaded && !isExecutive && user) {
      // In a high-fidelity system, we'd use array-contains for sharing.
      // For this MVP, we query by owner and the rules handle the rest.
      // Note: Firestore doesn't support complex OR filters via the standard hook easily.
      // We will rely on Rules for security and fetch everything, but filter UI side.
    }
    return base;
  }, [currentFolderId, isExecutive, user?.uid, permissionsLoaded]);

  const { data: rawFolders, loading: foldersLoading } = useQueryMesh<any>('folders', folderConstraints);
  const { data: rawAssets, loading: filesLoading } = useQueryMesh<any>('media', [where('folderId', '==', currentFolderId)]);
  
  const { data: staffMembers } = useQueryMesh<any>('staff_members', [], 100);
  const { data: allFolders } = useQueryMesh<any>('folders', [], 500);

  const { data: activeFolder } = useDocMesh<any>('folders', currentFolderId || '');

  // --- FRONTEND SECURITY MESH ---
  const filteredFolders = useMemo(() => {
    return rawFolders.filter(f => {
      const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase());
      if (isExecutive) return matchesSearch;
      const isOwner = f.ownerId === user?.uid;
      const isSharedUser = f.sharedWithUids?.includes(user?.uid);
      const isSharedRole = profile?.roles?.some((r: string) => f.sharedWithRoles?.includes(r));
      return matchesSearch && (isOwner || isSharedUser || isSharedRole);
    });
  }, [rawFolders, searchQuery, isExecutive, user?.uid, profile?.roles]);

  const filteredFiles = useMemo(() => {
    return rawAssets.filter(a => {
      const matchesSearch = a.fileName.toLowerCase().includes(searchQuery.toLowerCase());
      if (isExecutive) return matchesSearch;
      const isOwner = a.ownerId === user?.uid;
      const isSharedUser = a.sharedWithUids?.includes(user?.uid);
      const isSharedRole = profile?.roles?.some((r: string) => a.sharedWithRoles?.includes(r));
      return matchesSearch && (isOwner || isSharedUser || isSharedRole);
    });
  }, [rawAssets, searchQuery, isExecutive, user?.uid, profile?.roles]);

  const executeRemoteUpload = async (queuedFile: QueuedFile) => {
    if (!user) return;
    setQueuedFiles(prev => prev.map(f => f.id === queuedFile.id ? { ...f, status: 'uploading', progress: 5 } : f));

    try {
      const formData = new FormData();
      formData.append('file', queuedFile.file);

      const result = await propagateMediaToRemote(formData, currentFolderId);
      if (result.success) {
        setQueuedFiles(prev => prev.map(f => f.id === queuedFile.id ? { ...f, status: 'complete', progress: 100 } : f));
        setTimeout(() => {
          setQueuedFiles(prev => {
            const current = prev.find(f => f.id === queuedFile.id);
            if (current?.previewUrl) URL.revokeObjectURL(current.previewUrl);
            return prev.filter(f => f.id !== queuedFile.id);
          });
        }, 1500);
      } else {
        throw new Error(result.error);
      }
    } catch (err: any) {
      setQueuedFiles(prev => prev.map(f => f.id === queuedFile.id ? { ...f, status: 'error', errorMessage: err.message } : f));
    }
  };

  const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !user) return;
    const newItems: QueuedFile[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > MAX_FILE_SIZE) continue;
      const id = Math.random().toString(36).slice(2);
      const item: QueuedFile = { id, file, previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : '', name: file.name, size: file.size, type: file.type, progress: 0, status: 'pending' };
      newItems.push(item);
    }
    setQueuedFiles(prev => [...prev, ...newItems]);
    newItems.forEach(item => executeRemoteUpload(item));
    setIsUploadOpen(false);
  };

  const handleCreateFolder = async () => {
    if (!folderName.trim()) return;
    const res = await stabilizeFolder(folderName.trim(), currentFolderId);
    if (res.success) {
      toast({ title: "Folder Created" });
      setIsFolderDialogOpen(false);
      setFolderName('');
    }
  };

  const handleMoveNode = async (targetId: string | null) => {
    if (!movingNode) return;
    const res = await moveAssetNode(movingNode.id, targetId, movingNode.type);
    if (res.success) {
      toast({ title: "Registry Node Relocated" });
      setIsMoveDialogOpen(false);
      setMovingNode(null);
    }
  };

  const handleShare = async () => {
    if (!sharingNode || (!shareConfig.uid && !shareConfig.role)) return;
    setIsProcessing(true);
    try {
      const res = await shareAssetNode(sharingNode.id, sharingNode.type, shareConfig);
      if (res.success) {
        toast({ title: "Access Granted", description: "Identity permissions synchronized." });
        setShareConfig({ uid: '', role: '' });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRevoke = async (uid?: string, role?: string) => {
    if (!sharingNode) return;
    setIsProcessing(true);
    try {
      const res = await revokeAssetAccess(sharingNode.id, sharingNode.type, { uid, role });
      if (res.success) {
        toast({ title: "Access Revoked" });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePurge = async (node: any, type: 'FILE' | 'FOLDER') => {
    if (!confirm(`Execute clinical purge of this ${type.toLowerCase()} node?`)) return;
    if (type === 'FOLDER') await purgeFolder(node.id);
    else await deleteDoc(doc(db, 'media', node.id));
    toast({ title: "Node Purged" });
  };

  const loading = foldersLoading || filesLoading;

  return (
    <div className="space-y-8 pb-32 h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9] font-headline uppercase">Media Hub</h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">Identity-bound technical asset propagation mesh.</p>
        </div>
        <div className="flex gap-4">
           <Button onClick={() => setIsFolderDialogOpen(true)} variant="outline" className="gap-2 h-14 px-6 rounded-2xl border-border/50">
             <FolderPlus className="w-5 h-5 text-primary" /> Create Folder
           </Button>
           <Button onClick={() => setIsUploadOpen(true)} className="gap-3 h-14 px-8 rounded-2xl shadow-2xl bg-primary text-white font-black uppercase text-xs tracking-widest">
             <Upload className="w-5 h-5" /> Remote Intake
           </Button>
        </div>
      </div>

      <Card className="flex-1 border-none glass-card overflow-hidden flex flex-col shadow-2xl rounded-[3rem]">
        <header className="p-6 border-b border-border/30 bg-secondary/5 flex flex-col md:flex-row items-center gap-6 justify-between">
           <div className="flex items-center gap-4 flex-1">
              <Button 
                variant="ghost" 
                size="icon" 
                disabled={!currentFolderId} 
                onClick={() => setCurrentFolderId(activeFolder?.parentId || null)}
                className="h-10 w-10 rounded-xl"
              >
                <ChevronLeft className="w-6 h-6" />
              </Button>
              <div className="flex items-center gap-2 px-4 py-2 bg-background/50 rounded-xl border border-border/50 flex-1">
                 <button onClick={() => setCurrentFolderId(null)} className="text-[10px] font-black uppercase text-primary hover:underline">ROOT</button>
                 {currentFolderId && activeFolder && (
                   <>
                     <ChevronRight className="w-3 h-3 opacity-30" />
                     <span className="text-[10px] font-black uppercase truncate max-w-[150px]">{activeFolder.name}</span>
                   </>
                 )}
              </div>
           </div>
           <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search registry..." className="pl-10 h-10 rounded-xl bg-background" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
              <div className="flex bg-background/50 p-1 rounded-xl border border-border/50">
                 <button onClick={() => setViewMode('grid')} className={cn("p-2 rounded-lg transition-all", viewMode === 'grid' ? "bg-primary text-white shadow-lg" : "text-muted-foreground")}><LayoutGrid className="w-4 h-4" /></button>
                 <button onClick={() => setViewMode('list')} className={cn("p-2 rounded-lg transition-all", viewMode === 'list' ? "bg-primary text-white shadow-lg" : "text-muted-foreground")}><List className="w-4 h-4" /></button>
              </div>
           </div>
        </header>

        <CardContent className="flex-1 overflow-y-auto p-8 custom-scrollbar">
           {loading ? (
             <div className="flex flex-col items-center justify-center h-full space-y-4 opacity-40">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
                <p className="text-[10px] font-black uppercase tracking-widest">Registry Syncing...</p>
             </div>
           ) : filteredFolders.length === 0 && filteredFiles.length === 0 && queuedFiles.length === 0 ? (
             <EmptyState icon={HardDrive} title="Directory Quiescent" description="No authorized nodes resolved in this branch." />
           ) : (
             <div className={cn(
               viewMode === 'grid' ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-6" : "space-y-1"
             )}>
                {/* Upload Queues */}
                {queuedFiles.map(qf => (
                   <div key={qf.id} className={cn("relative border-2 border-dashed rounded-3xl p-4 flex flex-col items-center justify-center text-center gap-3 animate-pulse", viewMode === 'grid' ? "aspect-square" : "flex-row text-left h-16")}>
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[8px] font-black uppercase truncate">{qf.name}</p>
                        <Progress value={qf.progress} className="h-1 mt-1" />
                      </div>
                   </div>
                ))}

                {/* Folders */}
                {filteredFolders.map(folder => (
                  <div key={folder.id} 
                    onDoubleClick={() => setCurrentFolderId(folder.id)}
                    className={cn(
                      "group cursor-pointer rounded-2xl transition-all border border-transparent hover:border-primary/20",
                      viewMode === 'grid' ? "aspect-square flex flex-col items-center justify-center p-4 bg-secondary/5 hover:bg-primary/5" : "flex items-center gap-4 px-4 py-2 hover:bg-secondary/10"
                    )}
                  >
                    <div className={cn("flex items-center justify-center shrink-0 transition-transform duration-500 group-hover:scale-110", viewMode === 'grid' ? "w-16 h-16 bg-primary/5 rounded-2xl mb-3" : "w-10 h-10")}>
                       <Folder className="w-8 h-8 text-primary fill-primary/20" />
                    </div>
                    <div className="min-w-0 flex-1 text-center sm:text-left">
                       <p className="text-xs font-black uppercase truncate group-hover:text-primary transition-colors">{folder.name}</p>
                       <div className="flex items-center justify-center sm:justify-start gap-2 mt-1">
                          {folder.ownerId === user?.uid ? <Badge variant="outline" className="text-[6px] h-3 px-1 border-primary/20 text-primary">OWNER</Badge> : <Badge variant="outline" className="text-[6px] h-3 px-1 border-accent/20 text-accent">SHARED</Badge>}
                          <p className="text-[7px] font-black uppercase text-muted-foreground/60">{folder.itemCount || 0} Nodes</p>
                       </div>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                       <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
                             <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg"><MoreVertical className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 glass-card p-2 rounded-2xl">
                             <DropdownMenuLabel className="text-[9px] font-black uppercase px-4 py-2">Node Access</DropdownMenuLabel>
                             <DropdownMenuItem className="rounded-xl gap-3 font-bold text-xs" onClick={() => { setSharingNode({ id: folder.id, type: 'FOLDER', data: folder }); setIsShareDialogOpen(true); }}><Users className="w-4 h-4" /> Share Protocol</DropdownMenuItem>
                             <DropdownMenuSeparator className="bg-border/30" />
                             <DropdownMenuItem className="rounded-xl gap-3 font-bold text-xs" onClick={() => { setMovingNode({ id: folder.id, type: 'FOLDER' }); setIsMoveDialogOpen(true); }}><Move className="w-4 h-4" /> Relocate Folder</DropdownMenuItem>
                             <DropdownMenuItem className="rounded-xl gap-3 font-bold text-xs text-destructive" onClick={() => handlePurge(folder, 'FOLDER')}><Trash2 className="w-4 h-4" /> Purge Folder</DropdownMenuItem>
                          </DropdownMenuContent>
                       </DropdownMenu>
                    </div>
                  </div>
                ))}

                {/* Files */}
                {filteredFiles.map(asset => (
                  <div key={asset.id} 
                    onClick={() => { setSelectedAsset(asset); setIsDetailsOpen(true); }}
                    className={cn(
                      "group cursor-pointer rounded-2xl transition-all border border-transparent hover:border-primary/20",
                      viewMode === 'grid' ? "aspect-square flex flex-col overflow-hidden bg-background shadow-xl hover:scale-105" : "flex items-center gap-4 px-4 py-2 hover:bg-secondary/10"
                    )}
                  >
                     <div className={cn("relative shrink-0 overflow-hidden bg-secondary/20", viewMode === 'grid' ? "w-full aspect-square" : "w-10 h-10 rounded-lg")}>
                        {asset.mimeType?.startsWith('image/') ? (
                          <Image src={asset.url} alt="" fill className="object-cover group-hover:scale-110 transition-transform duration-700" unoptimized />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-primary/5"><File className="w-5 h-5 text-primary/40" /></div>
                        )}
                        {asset.ownerId !== user?.uid && <div className="absolute top-2 right-2 p-1 bg-background/80 backdrop-blur-md rounded-lg border border-border/30"><Users className="w-3 h-3 text-accent" /></div>}
                     </div>
                     <div className={cn("min-w-0 flex-1", viewMode === 'grid' ? "p-3 bg-secondary/5" : "")}>
                        <p className="text-[9px] font-black uppercase truncate group-hover:text-primary transition-colors">{asset.fileName}</p>
                        <p className="text-[7px] font-black uppercase text-muted-foreground/60">{Math.round(asset.size / 1024)} KB • {asset.mimeType?.split('/')[1]}</p>
                     </div>
                  </div>
                ))}
             </div>
           )}
        </CardContent>
      </Card>

      {/* Share Dialog */}
      <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
        <DialogContent className="glass-card border-none rounded-[2.5rem] p-10 max-w-xl">
           <DialogHeader className="space-y-4">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto border border-primary/20">
                 <Share2 className="w-8 h-8 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black uppercase tracking-tight text-center">Share Protocol</DialogTitle>
              <DialogDescription className="text-center font-medium">Grant operational access to specific identity nodes or roles.</DialogDescription>
           </DialogHeader>

           <div className="py-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest text-primary ml-1">Identity Access (User)</Label>
                    <Select value={shareConfig.uid} onValueChange={v => setShareConfig({ ...shareConfig, uid: v, role: '' })}>
                       <SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="Select Personnel" /></SelectTrigger>
                       <SelectContent className="rounded-xl">
                          {staffMembers.filter(s => s.uid !== user?.uid).map(s => <SelectItem key={s.uid} value={s.uid}>{s.name}</SelectItem>)}
                       </SelectContent>
                    </Select>
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest text-primary ml-1">Universal Role Access</Label>
                    <Select value={shareConfig.role} onValueChange={v => setShareConfig({ ...shareConfig, role: v, uid: '' })}>
                       <SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="Select Role" /></SelectTrigger>
                       <SelectContent className="rounded-xl">
                          {ALL_APN_ROLES.map(r => <SelectItem key={r} value={r}>{r.replace('_', ' ')}</SelectItem>)}
                       </SelectContent>
                    </Select>
                 </div>
              </div>
              <Button onClick={handleShare} disabled={isProcessing || (!shareConfig.uid && !shareConfig.role)} className="w-full h-12 rounded-xl font-black uppercase text-xs tracking-widest shadow-xl">
                 {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <UserPlus className="w-4 h-4 mr-2" />}
                 Grant Secure Access
              </Button>

              <div className="space-y-4 pt-6 border-t border-border/20">
                 <h4 className="text-[10px] font-black uppercase tracking-widest opacity-60">Active Access Mesh</h4>
                 <div className="space-y-2 max-h-[150px] overflow-y-auto custom-scrollbar">
                    {sharingNode?.data.sharedWithUids?.map((uid: string) => (
                      <div key={uid} className="flex items-center justify-between p-3 bg-secondary/5 rounded-xl border border-border/30 animate-fade-in-up">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary"><User className="w-4 h-4" /></div>
                            <p className="text-[10px] font-bold">{staffMembers.find(s => s.uid === uid)?.name || 'Unknown Node'}</p>
                         </div>
                         <Button variant="ghost" size="icon" onClick={() => handleRevoke(uid)} className="h-8 w-8 text-destructive"><X className="w-4 h-4" /></Button>
                      </div>
                    ))}
                    {sharingNode?.data.sharedWithRoles?.map((role: string) => (
                      <div key={role} className="flex items-center justify-between p-3 bg-accent/5 rounded-xl border border-accent/20 animate-fade-in-up">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center text-accent"><Shield className="w-4 h-4" /></div>
                            <p className="text-[10px] font-black uppercase tracking-widest">{role}</p>
                         </div>
                         <Button variant="ghost" size="icon" onClick={() => handleRevoke(undefined, role)} className="h-8 w-8 text-destructive"><X className="w-4 h-4" /></Button>
                      </div>
                    ))}
                    {(!sharingNode?.data.sharedWithUids?.length && !sharingNode?.data.sharedWithRoles?.length) && (
                      <p className="text-center text-[9px] font-bold text-muted-foreground uppercase py-4">Node is currently isolated (Private)</p>
                    )}
                 </div>
              </div>
           </div>
           <DialogFooter><Button variant="ghost" onClick={() => setIsShareDialogOpen(false)} className="w-full">Close Security Node</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Initiation Dialogs */}
      <Dialog open={isFolderDialogOpen} onOpenChange={setIsFolderDialogOpen}>
        <DialogContent className="glass-card border-none rounded-[2.5rem] p-10 max-w-sm">
          <DialogHeader className="text-center space-y-4">
             <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto"><FolderPlus className="w-8 h-8 text-primary" /></div>
             <DialogTitle className="text-2xl font-black uppercase">Initialize Folder</DialogTitle>
          </DialogHeader>
          <div className="py-6 space-y-2">
             <Label className="text-[10px] font-black uppercase ml-1">Directory Name</Label>
             <Input value={folderName} onChange={e => setFolderName(e.target.value)} placeholder="e.g. Production Assets" className="h-12 rounded-xl" autoFocus />
          </div>
          <DialogFooter className="gap-3">
             <Button variant="ghost" onClick={() => setIsFolderDialogOpen(false)} className="flex-1">Abort</Button>
             <Button onClick={handleCreateFolder} disabled={!folderName.trim()} className="flex-1 shadow-2xl">Stabilize Node</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent className="glass-card border-none rounded-[3rem] p-12 max-w-lg">
          <DialogHeader className="text-center space-y-4">
            <div className="w-20 h-20 bg-primary/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-primary/20">
              <Upload className="w-10 h-10 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight uppercase">Remote Intake</DialogTitle>
            <DialogDescription className="text-sm font-medium">Target Directory: <span className="text-primary font-black uppercase">{activeFolder?.name || 'ROOT'}</span></DialogDescription>
          </DialogHeader>
          <div className="py-8">
            <label className="group relative flex flex-col items-center justify-center w-full h-56 border-2 border-dashed border-border/50 rounded-[3rem] bg-secondary/5 hover:bg-secondary/10 hover:border-primary/30 transition-all cursor-pointer">
              <Plus className="w-10 h-10 text-muted-foreground mb-4 group-hover:scale-110 group-hover:text-primary transition-all duration-500" />
              <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Select Managed Resource</p>
              <input type="file" className="hidden" multiple onChange={handleFileSelection} />
            </label>
          </div>
          <DialogFooter><Button variant="ghost" onClick={() => setIsUploadOpen(false)} className="w-full">Abort Protocol</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Move Dialog */}
      <Dialog open={isMoveDialogOpen} onOpenChange={setIsMoveDialogOpen}>
        <DialogContent className="glass-card border-none rounded-[3rem] p-12 max-w-xl">
           <DialogHeader className="space-y-4">
              <DialogTitle className="text-3xl font-black uppercase tracking-tight">Relocate Node</DialogTitle>
              <DialogDescription className="font-medium text-lg">Select target registry branch for relocation.</DialogDescription>
           </DialogHeader>
           <div className="py-8 space-y-2 max-h-[40vh] overflow-y-auto custom-scrollbar">
              <button 
                onClick={() => handleMoveNode(null)}
                className="w-full text-left p-4 bg-secondary/10 rounded-2xl border border-transparent hover:border-primary/30 transition-all flex items-center gap-4"
              >
                 <HardDrive className="w-5 h-5 text-muted-foreground" />
                 <span className="text-[10px] font-black uppercase tracking-widest">Root Registry</span>
              </button>
              {allFolders.filter(f => f.id !== movingNode?.id).map(f => (
                <button 
                  key={f.id}
                  onClick={() => handleMoveNode(f.id)}
                  className="w-full text-left p-4 bg-secondary/10 rounded-2xl border border-transparent hover:border-primary/30 transition-all flex items-center gap-4"
                >
                   <Folder className="w-5 h-5 text-primary" />
                   <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-black uppercase tracking-widest truncate">{f.name}</p>
                      <p className="text-[8px] font-bold text-muted-foreground uppercase opacity-40">{f.path}</p>
                   </div>
                </button>
              ))}
           </div>
           <DialogFooter>
              <Button variant="ghost" onClick={() => setIsMoveDialogOpen(false)} className="w-full">Abort</Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Details Viewport */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="glass-card border-none rounded-[3rem] p-0 max-w-5xl overflow-hidden flex flex-col md:flex-row h-[85vh]">
          <div className="flex-1 bg-secondary/10 flex items-center justify-center p-8 md:p-16 relative">
            {selectedAsset?.mimeType?.startsWith('image/') ? <div className="relative w-full h-full"><Image src={selectedAsset.url} fill className="object-contain drop-shadow-2xl" alt="" unoptimized /></div> : <FileSearch className="w-32 h-32 text-primary/10" />}
            <Button variant="outline" size="icon" onClick={() => window.open(selectedAsset.url, '_blank')} className="absolute top-8 right-8 rounded-2xl h-12 w-12 bg-background/80 backdrop-blur-md"><ExternalLink className="w-5 h-5" /></Button>
          </div>
          <div className="w-full md:w-[400px] p-10 flex flex-col justify-between bg-card border-l border-border/30 overflow-y-auto">
            <div className="space-y-10">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h3 className="text-2xl font-black uppercase truncate max-w-[280px]">{selectedAsset?.fileName}</h3>
                  <Badge variant="outline" className={cn("uppercase font-black text-[8px] tracking-[0.2em] mt-2", selectedAsset?.ownerId === user?.uid ? "text-primary border-primary/20" : "text-accent border-accent/20")}>
                    {selectedAsset?.ownerId === user?.uid ? 'MY ASSET' : 'SHARED ASSET'}
                  </Badge>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsDetailsOpen(false)} className="rounded-xl"><X className="w-6 h-6" /></Button>
              </div>
              <div className="space-y-8">
                 <div className="grid grid-cols-2 gap-4">
                  <div className="p-5 bg-secondary/5 rounded-2xl border border-border/30"><p className="text-[9px] font-black uppercase opacity-40 mb-1">MIME Type</p><p className="text-xs font-black uppercase">{selectedAsset?.mimeType?.split('/')[1]}</p></div>
                  <div className="p-5 bg-secondary/5 rounded-2xl border border-border/30"><p className="text-[9px] font-black uppercase opacity-40 mb-1">Weight</p><p className="text-xs font-black">{Math.round(selectedAsset?.size / 1024)} KB</p></div>
                </div>
                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase text-muted-foreground ml-1">Propagation Link</p>
                  <div className="flex gap-2">
                    <Input readOnly value={selectedAsset?.url} className="text-[10px] h-10 rounded-xl bg-secondary/5 font-mono truncate" />
                    <Button variant="secondary" size="icon" className="rounded-xl shrink-0 h-10 w-10 shadow-lg" onClick={() => { navigator.clipboard.writeText(selectedAsset.url); toast({ title: 'URL Copied' }); }}><Copy className="w-4 h-4" /></Button>
                  </div>
                </div>
                {isExecutive && (
                  <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/10">
                     <p className="text-[8px] font-black uppercase text-primary tracking-[0.3em] mb-3">Executive Oversight</p>
                     <p className="text-[10px] font-medium leading-relaxed">This node is accessible to you via executive privilege.</p>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-16 flex flex-col gap-3">
              <Button onClick={() => { setIsDetailsOpen(false); setSharingNode({ id: selectedAsset.id, type: 'FILE', data: selectedAsset }); setIsShareDialogOpen(true); }} className="w-full h-12 rounded-xl gap-2 font-black uppercase text-[10px] bg-primary shadow-xl"><Share2 className="w-4 h-4" /> Share Protocol</Button>
              <div className="flex gap-3">
                <Button variant="destructive" onClick={() => handlePurge(selectedAsset, 'FILE')} className="flex-1 h-12 rounded-xl gap-2 font-black uppercase text-[10px] shadow-lg"><Trash2 className="w-4 h-4" /> Purge</Button>
                <Button onClick={() => { setIsDetailsOpen(false); setMovingNode({ id: selectedAsset.id, type: 'FILE' }); setIsMoveDialogOpen(true); }} className="flex-1 h-12 rounded-xl gap-2 font-black uppercase text-[10px] bg-secondary text-primary border border-primary/20"><Move className="w-4 h-4" /> Move</Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
