'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  MessageSquare as LucideMessageSquare, 
  Search as LucideSearch, 
  Loader2 as LucideLoader2, 
  Reply as LucideReply, 
  Trash2 as LucideTrash2, 
  Check as LucideCheck,
  EyeOff as LucideEyeOff,
  SendHorizontal as LucideSendHorizontal,
  ShieldCheck as LucideShieldCheck,
  FileText as LucideFileText,
  AlertCircle as LucideAlertCircle,
  Terminal as LucideTerminal,
  Copy as LucideCopy,
  Heart as LucideHeart,
  Shield as LucideShield,
  Zap as LucideZap,
  ChevronRight as LucideChevronRight,
  LayoutGrid as LucideLayoutGrid,
  Layers as LucideLayers,
  Clock as LucideClock,
  ArrowLeft as LucideArrowLeft,
  X as LucideX,
  RefreshCcw as LucideRefreshCcw,
  Undo2 as LucideUndo2,
  Filter as LucideFilter,
  ArrowRight as LucideArrowRight,
  ExternalLink as LucideExternalLink,
  RotateCcw as LucideRotateCcw,
  ShieldAlert as LucideShieldAlert
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { adminReplyToComment, moderateComment, purgeCommentNode, restoreCommentNode, getCommentMetadata } from '@/app/actions/blog-comments';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { where, orderBy } from 'firebase/firestore';
import { Switch } from '@/components/ui/switch';

/**
 * APN Comment Management Hub - STABILIZED v23.0
 * 
 * Clinical viewport for orchestrating the corporate community mesh.
 * FIXED: Resolved ReferenceError for isStaffMember by injecting the identity sentinel.
 */
export default function CommentManagementHub() {
  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showDeleted, setShowDeleted] = useState(false);
  const [isReplyDialogOpen, setIsReplyDialogOpen] = useState(false);
  const [isMetadataDialogOpen, setIsMetadataDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [selectedComment, setSelectedComment] = useState<any>(null);
  const [technicalMetadata, setTechnicalMetadata] = useState<any>(null);
  const [replyText, setReplyText] = useState('');

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- REGISTRY HANDSHAKE MESH ---
  const commentConstraints = useMemo(() => [
    where('isDeleted', '==', showDeleted), 
    orderBy('createdAt', 'desc')
  ], [showDeleted]);

  const postConstraints = useMemo(() => [
    where('category', '==', 'BLOG'), 
    where('isDeleted', '==', false),
    where('status', '==', 'published'),
    orderBy('createdAt', 'desc')
  ], []);

  const { data: allComments, loading: loadingComments, error: queryError } = useQueryMesh<any>(
    'blog_comments',
    commentConstraints,
    1000,
    permissionsLoaded && canManage
  );

  const { data: posts, loading: loadingPosts, error: postsError } = useQueryMesh<any>(
    'managed_content', 
    postConstraints, 
    500,
    permissionsLoaded && canManage
  );

  const postGroups = useMemo(() => {
    const groups: Record<string, { post: any; comments: any[]; count: number }> = {};
    
    allComments.forEach(comment => {
      const postId = comment.postId;
      if (!postId) return;
      
      if (!groups[postId]) {
        const post = posts.find(p => p.id === postId) || { 
          title: 'Unknown or Deleted Post', 
          id: postId,
          slug: 'unknown'
        };
        groups[postId] = { post, comments: [], count: 0 };
      }
      groups[postId].comments.push(comment);
      groups[postId].count++;
    });

    return Object.values(groups).sort((a, b) => b.count - a.count);
  }, [allComments, posts]);

  const activeGroup = useMemo(() => 
    postGroups.find(g => g.post.id === activePostId), 
    [postGroups, activePostId]
  );

  const filteredComments = useMemo(() => {
    if (!activeGroup) return [];
    return activeGroup.comments.filter(c => {
      const matchesSearch = c.authorName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.text?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
      return matchesSearch && matchesResource && matchesAction;
    });
  }, [activeGroup, searchQuery, statusFilter]);

  const handleModerate = async (commentId: string, status: any) => {
    setIsProcessing(commentId);
    try {
      const result = await moderateComment(commentId, status);
      if (result.success) {
        toast({ title: `Node Status: ${status.toUpperCase()}` });
      } else {
        toast({ variant: 'destructive', title: 'Action Failed', description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleViewMetadata = async (comment: any) => {
    setSelectedComment(comment);
    setIsProcessing(comment.id);
    try {
      const result = await getCommentMetadata(comment.id);
      if (result.success) {
        setTechnicalMetadata(result.data);
        setIsMetadataDialogOpen(true);
      } else {
        toast({ variant: 'destructive', title: 'Audit Failed', description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleReplySubmit = async () => {
    if (!selectedComment || !replyText.trim()) return;
    setIsProcessing('reply');
    try {
      const result = await adminReplyToComment(selectedComment.id, replyText);
      if (result.success) {
        toast({ title: "Reply Dispatched", description: "Official response stabilized." });
        setIsReplyDialogOpen(false);
        setReplyText('');
      } else {
        toast({ variant: 'destructive', title: 'Sync Failed', description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (commentId: string) => {
    if (!confirm('EXECUTE CLINICAL REMOVAL?')) return;
    setIsProcessing(commentId);
    try {
      const result = await purgeCommentNode(commentId);
      if (result.success) toast({ title: "Node Purged from Mesh" });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleRestore = async (commentId: string) => {
    setIsProcessing(commentId);
    try {
      const result = await restoreCommentNode(commentId);
      if (result.success) toast({ title: "Node Restored" });
    } finally {
      setIsProcessing(null);
    }
  };

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (err as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-6 p-6 bg-destructive/5 rounded-2xl border border-destructive/20 space-y-4 text-left max-w-md mx-auto animate-fade-in-up">
        <div className="flex items-center gap-3 border-b border-destructive/10 pb-3">
           <LucideTerminal className="w-4 h-4 text-destructive" />
           <h4 className="text-[10px] font-black uppercase tracking-widest text-destructive">Diagnostic Sentinel</h4>
        </div>
        <div className="p-3 bg-background/5 rounded-xl border border-destructive/10">
           <p className="text-[11px] font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
        </div>
        <div className="flex flex-wrap gap-3">
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[9px] tracking-widest rounded-lg h-9 px-4 gap-2">
                <LucideExternalLink className="w-3.5 h-3.5" /> Initialize Index
             </Button>
           )}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-lg border-destructive/20 text-destructive h-9 px-4 gap-2 text-[9px] font-black uppercase tracking-widest">
              <LucideCopy className="w-3.5 h-3.5" /> Copy Details
           </Button>
        </div>
      </div>
    );
  };

  if (!permissionsLoaded) return <div className="flex justify-center p-24"><LucideLoader2 className="animate-spin text-primary w-10 h-10" /></div>;

  if (!canManage) {
    return <EmptyState icon={LucideShieldAlert} title="Access Denied" description="Your identity node lacks permission for community moderation." />;
  }

  const anyError = queryError || postsError;

  return (
    <div className="h-[calc(100vh-10rem)] md:h-[calc(100vh-12rem)] flex gap-4 md:gap-8 animate-fade-in-up">
      
      <Card className={cn(
        "w-full md:w-80 lg:w-96 border-none glass-card flex flex-col shrink-0 overflow-hidden transition-all duration-500",
        activePostId ? "hidden md:flex" : "flex"
      )}>
        <CardHeader className="p-6 border-b border-border/30 bg-secondary/5 space-y-4">
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <LucideLayoutGrid className="w-5 h-5 text-primary" />
                 <CardTitle className="text-xl font-black uppercase tracking-tight">Post Mesh</CardTitle>
              </div>
              <div className="flex items-center gap-2">
                 <Label className="text-[8px] font-black uppercase tracking-widest opacity-40">Archive</Label>
                 <Switch checked={showDeleted} onCheckedChange={setShowDeleted} size="sm" />
              </div>
           </div>
           <p className="text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em] opacity-60">
              {showDeleted ? 'Registry: Purged Nodes' : 'Registry: Active Threads'}
           </p>
        </CardHeader>
        
        <CardContent className="flex-1 p-3 space-y-1 overflow-y-auto custom-scrollbar">
           {loadingComments || loadingPosts ? (
             <div className="flex flex-col items-center justify-center p-12 space-y-4 opacity-40">
               <LucideLoader2 className="w-6 h-6 animate-spin text-primary" />
               <p className="text-[8px] font-black uppercase tracking-widest">Syncing Nodes</p>
             </div>
           ) : anyError ? (
              <div className="p-4 text-center space-y-4">
                 <LucideAlertCircle className="w-8 h-8 mx-auto text-destructive" />
                 <p className="text-[10px] font-black uppercase text-destructive tracking-widest">Registry Sync Interrupted</p>
                 {renderDiagnosticPanel(anyError)}
              </div>
           ) : postGroups.length === 0 ? (
             <div className="p-8 text-center space-y-4 opacity-40">
                <LucideMessageSquare className="w-8 h-8 mx-auto" />
                <p className="text-[9px] font-black uppercase tracking-widest leading-relaxed">Registry Quiescent</p>
             </div>
           ) : (
             postGroups.map((group) => (
               <button
                key={group.post.id}
                onClick={() => setActivePostId(group.post.id)}
                className={cn(
                  "w-full text-left p-4 rounded-2xl transition-all duration-300 flex items-center justify-between group relative border border-transparent",
                  activePostId === group.post.id ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "hover:bg-secondary/10"
                )}
               >
                 <div className="flex items-center gap-4 min-w-0">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border",
                      activePostId === group.post.id ? "bg-white/20 border-white/20" : "bg-primary/5 border-primary/10"
                    )}>
                      <LucideFileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate leading-tight uppercase">{group.post.title}</p>
                      <p className={cn("text-[9px] font-black uppercase tracking-widest opacity-60 mt-0.5", activePostId === group.post.id ? "text-white" : "text-primary")}>
                         {group.count} Interaction Nodes
                      </p>
                    </div>
                 </div>
                 <LucideChevronRight className={cn("w-4 h-4 opacity-0 group-hover:opacity-100 transition-all", activePostId === group.post.id && "opacity-100 text-white")} />
               </button>
             ))
           )}
        </CardContent>
      </Card>

      <Card className={cn(
        "flex-1 border-none glass-card flex flex-col overflow-hidden relative transition-all",
        !activePostId ? "hidden md:flex" : "flex"
      )}>
        {!activeGroup ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-6 opacity-40 p-12 text-center">
             <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center">
                <LucideMessageSquare className="w-12 h-12 text-primary" />
             </div>
             <div className="space-y-2">
                <p className="text-xl font-black uppercase tracking-widest">Select Narrative Node</p>
                <p className="text-sm font-medium max-w-xs mx-auto">Choose a post thread from the registry to begin moderation.</p>
             </div>
          </div>
        ) : (
          <>
            <CardHeader className="p-6 md:p-8 border-b border-border/30 bg-secondary/5 flex flex-col lg:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4 min-w-0 flex-1">
                 <button onClick={() => setActivePostId(null)} className="p-2 rounded-xl hover:bg-secondary/10 transition-all">
                    <LucideArrowLeft className="w-6 h-6" />
                 </button>
                 <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-3">
                       <h2 className="text-xl md:text-2xl font-black tracking-tight truncate uppercase leading-none">{activeGroup.post.title}</h2>
                       <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black text-[8px] hidden sm:flex">THREAD-01</Badge>
                    </div>
                    <div className="flex items-center gap-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                       <span className="flex items-center gap-1.5"><LucideUsers className="w-3.5 h-3.5" /> {activeGroup.count} Combined Nodes</span>
                       {showDeleted && <span className="flex items-center gap-1.5 text-destructive"><LucideTrash2 className="w-3.5 h-3.5" /> Purged View</span>}
                    </div>
                 </div>
              </div>
              
              <div className="flex items-center gap-3 w-full lg:w-auto">
                 <div className="relative flex-1 lg:w-64">
                    <LucideSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                    <Input 
                      placeholder="Query thread..." 
                      className="pl-10 h-10 text-xs rounded-xl bg-background/50"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                    />
                 </div>
                 <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-32 h-10 rounded-xl bg-background/50 border-border/50 text-[10px] font-black uppercase">
                       <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                       <SelectItem value="ALL">ALL</SelectItem>
                       <SelectItem value="approved">APPROVED</SelectItem>
                       <SelectItem value="pending">PENDING</SelectItem>
                       <SelectItem value="hidden">HIDDEN</SelectItem>
                    </SelectContent>
                 </Select>
                 <Button variant="ghost" size="icon" onClick={() => window.location.reload()} className="h-10 w-10 rounded-xl bg-background/50 border border-border/50"><LucideRefreshCcw className="w-4 h-4" /></Button>
              </div>
            </CardHeader>

            <CardContent className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar space-y-6">
               {anyError ? (
                 <div className="py-12 text-center space-y-8 animate-fade-in-up">
                    <div className="w-16 h-16 bg-destructive/10 rounded-2xl flex items-center justify-center border border-destructive/20 mx-auto">
                       <LucideAlertCircle className="w-8 h-8 text-destructive" />
                    </div>
                    <div className="space-y-2">
                       <h4 className="text-base font-black uppercase tracking-tight text-destructive">Discovery Mesh Failed</h4>
                    </div>
                    {renderDiagnosticPanel(anyError)}
                 </div>
               ) : filteredComments.length === 0 ? (
                 <div className="py-20 text-center space-y-4 opacity-30">
                    <LucideLayers className="w-10 h-10 mx-auto text-muted-foreground" />
                    <p className="text-[10px] font-black uppercase tracking-widest">No matching nodes resolved</p>
                 </div>
               ) : (
                 <div className="space-y-6">
                    {filteredComments.map((comment: any) => {
                      const isHidden = comment.status === 'hidden';
                      const isPurged = comment.isDeleted === true;

                      return (
                        <Card key={comment.id} className={cn(
                          "border-none glass-card transition-all duration-500 overflow-hidden relative border-l-4 group",
                          isPurged ? "border-destructive/60 bg-destructive/5" : isHidden ? "border-destructive/40 opacity-60 grayscale-[0.5]" : "border-primary/40 hover:border-primary shadow-xl"
                        )}>
                          <CardContent className="p-6 md:p-8 flex flex-col lg:flex-row gap-10">
                             <div className="flex-1 space-y-6 min-w-0">
                                <div className="flex items-center justify-between">
                                   <div className="flex items-center gap-4">
                                      <Avatar className="h-10 w-10 border-2 border-primary/20">
                                         <AvatarFallback className="font-black bg-primary/5 text-primary uppercase">{comment.authorName?.charAt(0)}</AvatarFallback>
                                      </Avatar>
                                      <div>
                                         <p className="font-black text-sm uppercase tracking-tight leading-none">{comment.authorName}</p>
                                         <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1.5">{format(comment.createdAt?.toDate() || new Date(), 'PPpp')}</p>
                                      </div>
                                   </div>
                                   <div className="flex items-center gap-2">
                                      {isPurged && <Badge variant="destructive" className="text-[7px] font-black uppercase px-2 h-5">PURGED</Badge>}
                                      <StatusIndicator status={comment.status} label={comment.status} />
                                   </div>
                                </div>

                                <div className="space-y-4">
                                   <div className="p-5 bg-secondary/5 rounded-3xl border border-border/50 group-hover:border-primary/20 transition-all">
                                      <p className="text-base font-medium leading-relaxed italic text-foreground/80">"{comment.text}"</p>
                                   </div>
                                   
                                   {comment.teamReply && (
                                     <div className="ml-8 p-4 rounded-2xl bg-primary/5 border border-primary/10 relative mt-4 shadow-sm animate-fade-in-up">
                                        <div className="flex items-center gap-2 mb-2">
                                           <LucideShieldCheck className="w-3.5 h-3.5 text-primary" />
                                           <span className="text-[8px] font-black uppercase tracking-[0.2em] text-primary">Official Response</span>
                                        </div>
                                        <p className="text-xs font-bold leading-relaxed">{comment.teamReply.text || comment.teamReply}</p>
                                        <p className="text-[8px] font-black uppercase text-muted-foreground mt-2">By {comment.teamReply.authorName} • {comment.teamReply.authorDept}</p>
                                     </div>
                                   )}
                                </div>

                                <div className="flex items-center gap-6 pt-2">
                                   <span className="flex items-center gap-2 text-[10px] font-black uppercase text-muted-foreground">
                                      <LucideHeart className="w-3.5 h-3.5 text-primary opacity-40" /> {comment.likes?.length || 0} Likes
                                   </span>
                                   <Button variant="ghost" size="sm" onClick={() => handleViewMetadata(comment)} className="h-8 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2 bg-secondary/30">
                                      <LucideTerminal className="w-3 h-3" /> Audit Registry
                                   </Button>
                                </div>
                             </div>

                             <div className="w-full lg:w-48 shrink-0 flex flex-col gap-2.5 justify-center border-t lg:border-t-0 lg:border-l border-border/20 pt-6 lg:pt-0 lg:pl-8">
                                {!isPurged ? (
                                  <>
                                    <Button 
                                      onClick={() => { setSelectedComment(comment); setReplyText(comment.teamReply?.text || ''); setIsReplyDialogOpen(true); }}
                                      className="w-full h-10 rounded-xl gap-3 font-black uppercase text-[10px] tracking-widest bg-primary text-white shadow-xl"
                                    >
                                      <LucideReply className="w-4 h-4" /> Reply
                                    </Button>
                                    
                                    {isHidden ? (
                                      <Button 
                                        variant="outline" 
                                        size="sm" 
                                        onClick={() => handleModerate(comment.id, 'approved')} 
                                        className="rounded-xl h-10 gap-2 font-black uppercase text-[9px] tracking-widest border-border/50"
                                      >
                                        <LucideCheck className="w-3.5 h-3.5" /> Approve
                                      </Button>
                                    ) : (
                                      <Button 
                                        variant="outline" 
                                        size="sm" 
                                        onClick={() => handleModerate(comment.id, 'hidden')} 
                                        className="rounded-xl h-10 gap-2 font-black uppercase text-[9px] tracking-widest text-orange-600 border-orange-500/20"
                                      >
                                        <LucideEyeOff className="w-3.5 h-3.5" /> Hide Node
                                      </Button>
                                    )}
                                    
                                    <Button 
                                      variant="ghost" 
                                      size="sm" 
                                      onClick={() => handlePurge(comment.id)} 
                                      className="rounded-xl h-10 gap-2 font-black uppercase text-[9px] tracking-widest text-destructive hover:bg-destructive/5"
                                    >
                                      <LucideTrash2 className="w-3.5 h-3.5" /> Purge
                                    </Button>
                                  </>
                                ) : (
                                  <Button 
                                    onClick={() => handleRestore(comment.id)} 
                                    className="w-full h-10 rounded-xl gap-3 font-black uppercase text-[10px] tracking-widest bg-green-600 text-white shadow-xl"
                                  >
                                    <LucideUndo2 className="w-4 h-4" /> Restore Node
                                  </Button>
                                )}
                             </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                 </div>
               )}
            </CardContent>
          </>
        )}
      </Card>

      <Dialog open={isMetadataDialogOpen} onOpenChange={setIsMetadataDialogOpen}>
        <DialogContent className="glass-card border-none max-xl rounded-[2.5rem] p-12 shadow-3xl">
           <DialogHeader className="space-y-4 text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                 <LucideShieldCheck className="w-10 h-10 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black uppercase tracking-tight">Audit Discovery</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center text-muted-foreground">Technical telemetry for node {selectedComment?.displayId || selectedComment?.id.slice(0, 8)}.</DialogDescription>
           </DialogHeader>

           {technicalMetadata && (
             <div className="py-8 space-y-6">
                <div className="grid grid-cols-1 gap-4">
                   <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50 space-y-1">
                      <p className="text-[9px] font-black uppercase text-primary tracking-widest">Requester IP Node</p>
                      <p className="font-mono text-sm font-bold">{technicalMetadata.ip}</p>
                   </div>
                   <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50 space-y-1">
                      <p className="text-[9px] font-black uppercase text-primary tracking-widest">Approximate Location</p>
                      <p className="font-bold text-sm uppercase">{technicalMetadata.approximateLocation || 'Unknown'}</p>
                   </div>
                   <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50 space-y-2">
                      <p className="text-[9px] font-black uppercase text-primary tracking-widest">Device User-Agent</p>
                      <p className="font-mono text-[10px] leading-relaxed break-all opacity-80">{technicalMetadata.userAgent}</p>
                   </div>
                </div>
                <div className="p-6 bg-primary/5 rounded-3xl border border-primary/20 flex gap-4">
                   <LucideShield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                   <p className="text-[9px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                     Strictly server-side metadata. Retention protocol: 90 days.
                   </p>
                </div>
             </div>
           )}

           <DialogFooter>
              <Button variant="ghost" onClick={() => setIsMetadataDialogOpen(false)} className="w-full rounded-xl font-black uppercase tracking-widest text-[10px]">Close Discovery Viewport</Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isReplyDialogOpen} onOpenChange={setIsReplyDialogOpen}>
        <DialogContent className="glass-card border-none max-xl rounded-[2.5rem] p-12 shadow-3xl">
           <DialogHeader className="space-y-4 text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                 <LucideReply className="w-10 h-10 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">Official Response</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center text-muted-foreground">Stabilize a team reply for {selectedComment?.authorName}.</DialogDescription>
           </DialogHeader>

           <div className="py-8 space-y-8">
              <div className="p-6 bg-secondary/5 rounded-2xl border border-border/50">
                 <p className="text-[10px] font-black uppercase text-muted-foreground mb-2">Original Narrative</p>
                 <p className="text-sm font-medium italic opacity-60">"{selectedComment?.text}"</p>
              </div>

              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Team Reply Body</Label>
                 <Textarea 
                   placeholder="Enter official technical response..." 
                   className="min-h-[150px] rounded-3xl bg-secondary/5 border-border/50 font-medium"
                   value={replyText}
                   onChange={e => setReplyText(e.target.value)}
                 />
              </div>

              <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4">
                 <LucideShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                 <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-primary">Identity Attribution</p>
                    <p className="text-[9px] font-bold text-muted-foreground leading-relaxed uppercase">
                      Replying as: <span className="text-primary">{profile?.displayName || 'APN Official'}</span>. All dispatches are forensicially logged.
                    </p>
                 </div>
              </div>
           </div>

           <DialogFooter className="pt-8 border-t border-border/20 gap-3">
              <Button variant="ghost" onClick={() => setIsReplyDialogOpen(false)} disabled={isProcessing !== null}>Abort</Button>
              <Button 
                onClick={handleReplySubmit} 
                disabled={isProcessing !== null || !replyText.trim()}
                className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white"
              >
                 {isProcessing === 'reply' ? <LucideLoader2 className="w-4 h-4 animate-spin mr-2" /> : <LucideReply className="w-4 h-4 mr-2" />}
                 Dispatch Reply
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
