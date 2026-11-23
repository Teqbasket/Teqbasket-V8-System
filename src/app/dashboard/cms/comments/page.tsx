
'use client';

import React, { useState, useMemo } from 'react';
import { 
  MessageSquare, 
  Search, 
  Loader2, 
  MoreVertical, 
  Reply, 
  Trash2, 
  RotateCcw,
  Check,
  EyeOff,
  SendHorizontal,
  ShieldCheck,
  FileText,
  AlertCircle,
  Terminal,
  Copy,
  Activity,
  Heart,
  Smartphone,
  Shield,
  Zap,
  Globe,
  MapPin,
  X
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
import { adminReplyToComment, moderateComment, purgeCommentNode, getCommentMetadata } from '@/app/actions/blog-comments';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { where, orderBy } from 'firebase/firestore';
import Link from 'next/link';

/**
 * APN Comment Management Hub - ACCESSIBILITY & DESIGN OPTIMIZED v17.0
 * Forensic viewport for community moderation with a premium operational aesthetic.
 */
export default function CommentManagementHub() {
  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isReplyDialogOpen, setIsReplyDialogOpen] = useState(false);
  const [isMetadataDialogOpen, setIsMetadataDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [selectedComment, setSelectedComment] = useState<any>(null);
  const [technicalMetadata, setTechnicalMetadata] = useState<any>(null);
  const [replyText, setReplyText] = useState('');

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);

  // Synchronize with the Comments Registry
  const { data: comments, loading, error: queryError } = useQueryMesh<any>(
    'blog_comments',
    [where('isDeleted', '==', false), orderBy('createdAt', 'desc')],
    100,
    permissionsLoaded && canManage
  );

  const { data: posts } = useQueryMesh<any>('managed_content', [where('category', '==', 'BLOG')], 100);

  const filteredComments = useMemo(() => {
    return comments.filter(c => {
      const matchesSearch = c.authorName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.text?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [comments, searchQuery, statusFilter]);

  const handleModerate = async (commentId: string, status: any) => {
    setIsProcessing(commentId);
    try {
      const result = await moderateComment(commentId, status);
      if (result.success) {
        toast({ title: `Comment ${status.toUpperCase()}` });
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
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (commentId: string) => {
    if (!confirm('Execute clinical removal? This action is reversible by a Super Admin.')) return;
    setIsProcessing(commentId);
    try {
      const result = await purgeCommentNode(commentId);
      if (result.success) toast({ title: "Node Purged" });
    } finally {
      setIsProcessing(null);
    }
  };

  if (!permissionsLoaded) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>;

  if (!canManage) {
    return <EmptyState icon={ShieldAlert} title="Access Denied" description="Insufficient clearance for community moderation." />;
  }

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Comment Mesh
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Orchestrate community discovery, team engagement, and technical moderation.
          </p>
        </div>
      </div>

      <Card className="border-none glass-card p-6">
        <div className="flex flex-col lg:flex-row items-center gap-6">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input 
              placeholder="Search by author or text..." 
              aria-label="Search comments"
              className="pl-12 h-12 rounded-2xl bg-background/50 border-border/50"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-4 w-full lg:w-auto">
             <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full lg:w-48 h-12 rounded-2xl bg-background/50 border-border/50" aria-label="Filter by status">
                   <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                   <SelectItem value="ALL">All Statuses</SelectItem>
                   <SelectItem value="approved">Approved</SelectItem>
                   <SelectItem value="pending">Pending</SelectItem>
                   <SelectItem value="hidden">Hidden</SelectItem>
                </SelectContent>
             </Select>
             <button 
              onClick={() => window.location.reload()} 
              className="p-3 rounded-xl hover:bg-secondary/50 transition-all text-muted-foreground"
              aria-label="Refresh list"
             >
                <RotateCcw className="w-5 h-5" />
             </button>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        {loading ? (
          <div className="flex justify-center p-24"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>
        ) : filteredComments.length === 0 ? (
          <EmptyState icon={MessageSquare} title="Registry Quiescent" description="No comments match the current parameters." />
        ) : (
          <div className="grid grid-cols-1 gap-6" role="feed" aria-label="Comment moderation list">
             {filteredComments.map((comment: any) => {
               const post = posts.find(p => p.id === comment.postId);
               const isHidden = comment.status === 'hidden';
               
               return (
                 <Card key={comment.id} className={cn(
                   "border-none glass-card transition-all duration-500 overflow-hidden relative border-l-4",
                   isHidden ? "border-destructive/40 opacity-60 grayscale-[0.5]" : "border-primary/40 group hover:border-primary shadow-xl"
                 )}>
                    <CardContent className="p-8">
                       <div className="flex flex-col lg:flex-row justify-between gap-10">
                          <div className="flex-1 space-y-6 min-w-0">
                             <div className="flex items-start justify-between">
                                <div className="flex items-center gap-4">
                                   <Avatar className="h-10 w-10 border-2 border-primary/20">
                                      <AvatarFallback className="font-black bg-primary/5 text-primary">{comment.authorName?.charAt(0)}</AvatarFallback>
                                   </Avatar>
                                   <div>
                                      <p className="font-black text-sm uppercase tracking-tight">{comment.authorName}</p>
                                      <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{format(comment.createdAt?.toDate() || new Date(), 'PPpp')}</p>
                                   </div>
                                </div>
                                <StatusIndicator status={comment.status} label={comment.status} />
                             </div>

                             <div className="space-y-4">
                                <div className="p-6 bg-secondary/5 rounded-3xl border border-border/50 group-hover:border-primary/20 transition-all relative">
                                   <p className="text-lg font-medium leading-relaxed italic text-foreground/80">"{comment.text}"</p>
                                   <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-all"><MessageSquare className="w-8 h-8" aria-hidden="true" /></div>
                                </div>
                                
                                {comment.teamReply && (
                                  <div className="ml-8 p-5 rounded-2xl bg-primary/5 border border-primary/10 relative shadow-sm" role="note" aria-label="Team response">
                                     <div className="flex items-center gap-2 mb-2">
                                        <ShieldCheck className="w-3 h-3 text-primary" aria-hidden="true" />
                                        <span className="text-[8px] font-black uppercase tracking-[0.2em] text-primary">Team Response</span>
                                     </div>
                                     <p className="text-xs font-bold leading-relaxed">{comment.teamReply.text || comment.teamReply}</p>
                                     <p className="text-[8px] font-black uppercase text-muted-foreground mt-2">By {comment.teamReply.authorName} • {comment.teamReply.authorDept}</p>
                                  </div>
                                )}
                             </div>

                             <div className="flex flex-wrap items-center gap-6 pt-2">
                                <Link href={`/blog/${post?.slug}`} className="flex items-center gap-2 text-[10px] font-black uppercase text-primary hover:underline">
                                   <FileText className="w-3.5 h-3.5" aria-hidden="true" /> Post: {post?.title || 'Unknown Post'}
                                </Link>
                                <span className="flex items-center gap-2 text-[10px] font-black uppercase text-muted-foreground">
                                   <Heart className="w-3.5 h-3.5 text-primary opacity-40" aria-hidden="true" /> {comment.likes?.length || 0} Likes
                                </span>
                             </div>
                          </div>

                          <div className="w-full lg:w-56 shrink-0 flex flex-col gap-3 justify-center border-t lg:border-t-0 lg:border-l border-border/20 pt-8 lg:pt-0 lg:pl-10">
                             <Button 
                               onClick={() => { setSelectedComment(comment); setReplyText(comment.teamReply?.text || ''); setIsReplyDialogOpen(true); }}
                               className="w-full h-11 rounded-xl gap-3 font-black uppercase text-[10px] tracking-widest bg-primary text-white shadow-xl"
                             >
                                <Reply className="w-4 h-4" aria-hidden="true" /> Team Reply
                             </Button>
                             
                             <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleViewMetadata(comment)}
                              disabled={isProcessing === comment.id}
                              className="w-full h-10 gap-3 font-black uppercase text-[9px] tracking-widest border-border/50"
                             >
                                {isProcessing === comment.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Terminal className="w-4 h-4" aria-hidden="true" />}
                                Audit Mesh
                             </Button>
                             
                             <div className="grid grid-cols-2 gap-2">
                                {isHidden ? (
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => handleModerate(comment.id, 'approved')} 
                                    disabled={isProcessing === comment.id}
                                    className="rounded-xl h-10 gap-2 font-black uppercase text-[8px]"
                                  >
                                     <Check className="w-3 h-3" aria-hidden="true" /> Approve
                                  </Button>
                                ) : (
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => handleModerate(comment.id, 'hidden')} 
                                    disabled={isProcessing === comment.id}
                                    className="rounded-xl h-10 gap-2 font-black uppercase text-[8px] text-orange-600 border-orange-500/20"
                                  >
                                     <EyeOff className="w-3 h-3" aria-hidden="true" /> Hide Node
                                  </Button>
                                )}
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={() => handlePurge(comment.id)} 
                                  className="rounded-xl h-10 gap-2 font-black uppercase text-[8px] text-destructive hover:bg-destructive/5"
                                >
                                   <Trash2 className="w-3 h-3" aria-hidden="true" /> Purge
                                </Button>
                             </div>
                          </div>
                       </div>
                    </CardContent>
                 </Card>
               );
             })}
          </div>
        )}
      </div>

      {/* --- AUDIT METADATA DIALOG --- */}
      <Dialog open={isMetadataDialogOpen} onOpenChange={setIsMetadataDialogOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
           <DialogHeader className="space-y-4 text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                 <ShieldCheck className="w-10 h-10 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black tracking-tight uppercase">Forensic Metadata</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center">Technical telemetry for identity node validation.</DialogDescription>
           </DialogHeader>

           {technicalMetadata && (
             <div className="py-8 space-y-6">
                <div className="grid grid-cols-1 gap-4">
                   <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50 space-y-1">
                      <p className="text-[9px] font-black uppercase text-primary tracking-widest">Requester IP Node</p>
                      <div className="flex items-center gap-3">
                         <Globe className="w-4 h-4 text-muted-foreground opacity-40" />
                         <p className="font-mono text-sm font-bold">{technicalMetadata.ip}</p>
                      </div>
                   </div>

                   <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50 space-y-1">
                      <p className="text-[9px] font-black uppercase text-primary tracking-widest">Approximate Location</p>
                      <div className="flex items-center gap-3">
                         <MapPin className="w-4 h-4 text-muted-foreground opacity-40" />
                         <p className="font-bold text-sm uppercase">{technicalMetadata.approximateLocation || 'Unknown Mesh'}</p>
                      </div>
                   </div>

                   <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50 space-y-2">
                      <p className="text-[9px] font-black uppercase text-primary tracking-widest">Device Propagation Node (User-Agent)</p>
                      <div className="flex items-start gap-3">
                         <Smartphone className="w-4 h-4 text-muted-foreground opacity-40 mt-1 shrink-0" />
                         <p className="font-mono text-[10px] leading-relaxed break-all opacity-80">{technicalMetadata.userAgent}</p>
                      </div>
                   </div>
                </div>

                <div className="p-6 bg-primary/5 rounded-3xl border border-primary/20 flex gap-4">
                   <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                   <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                     This metadata is strictly server-side and isolated from public discovery. Retention period: 90 days for moderation auditing.
                   </p>
                </div>
             </div>
           )}

           <DialogFooter>
              <Button variant="ghost" onClick={() => setIsMetadataDialogOpen(false)} className="w-full h-12 rounded-xl font-black uppercase tracking-widest text-[10px]">Close Viewport</Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- TEAM REPLY DIALOG --- */}
      <Dialog open={isReplyDialogOpen} onOpenChange={setIsReplyDialogOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
           <DialogHeader className="space-y-4 text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                 <Reply className="w-10 h-10 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">Official Response</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center">Stabilize a team reply for {selectedComment?.authorName}.</DialogDescription>
           </DialogHeader>

           <div className="py-8 space-y-8">
              <div className="p-6 bg-secondary/5 rounded-2xl border border-border/50">
                 <p className="text-[10px] font-black uppercase text-muted-foreground mb-2">Comment Narrative</p>
                 <p className="text-sm font-medium italic opacity-60">"{selectedComment?.text}"</p>
              </div>

              <div className="space-y-2">
                 <Label htmlFor="replyBody" className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Team Reply Body</Label>
                 <Textarea 
                   id="replyBody"
                   placeholder="Enter official technical response..." 
                   className="min-h-[150px] rounded-3xl bg-secondary/5 border-border/50"
                   value={replyText}
                   onChange={e => setReplyText(e.target.value)}
                 />
              </div>

              <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4">
                 <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                 <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-primary">Identity Attribution</p>
                    <p className="text-[9px] font-bold text-muted-foreground leading-relaxed uppercase">
                      Replied as: <span className="text-primary">{profile?.displayName} ({profile?.designation})</span>. All team replies are forensicially logged.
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
                 {isProcessing === 'reply' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <SendHorizontal className="w-4 h-4 mr-2" />}
                 Dispatch Reply
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
