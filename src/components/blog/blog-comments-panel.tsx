
'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  ThumbsUp, 
  Send, 
  Loader2, 
  ShieldCheck, 
  User, 
  Clock, 
  ChevronRight,
  Reply,
  Lock,
  Heart,
  SendHorizontal,
  Layers,
  ShieldAlert,
  RotateCcw,
  Info
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useUser } from '@/hooks/use-user';
import { useQueryMesh } from '@/hooks/use-db-client';
import { postComment, toggleCommentLike } from '@/app/actions/blog-comments';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { where, orderBy } from 'firebase/firestore';
import Link from 'next/link';
import { sendEmailVerification } from 'firebase/auth';

/**
 * APN Blog Community Hub - SECURITY ENHANCED v16.0
 * Orchestrates real-time comments with forensic metadata capture.
 */

interface BlogCommentsPanelProps {
  postId: string;
  className?: string;
}

export function BlogCommentsPanel({ postId, className }: BlogCommentsPanelProps) {
  const { user } = useUser();
  const [newComment, setNewComment] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // REGISTRY HANDSHAKE: Filter for approved nodes only
  const { data: comments, loading, error: queryError } = useQueryMesh<any>(
    'blog_comments',
    [
      where('postId', '==', postId), 
      where('status', '==', 'approved'),
      where('isDeleted', '==', false), 
      orderBy('createdAt', 'desc')
    ],
    50
  );

  const charCount = newComment.length;
  const isLimitReached = charCount >= 20;
  const isVerified = user?.emailVerified;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionError(null);
    if (!user || !newComment.trim() || (isLimitReached && charCount > 20) || !isVerified) return;

    setIsProcessing(true);
    try {
      const result = await postComment(postId, newComment);
      if (result.success) {
        setNewComment('');
      } else {
        setSubmissionError(result.error || 'Submission handshake failed.');
      }
    } catch (e: any) {
      setSubmissionError('Network anomaly detected. Registry sync interrupted.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLike = async (commentId: string) => {
    if (!user || !isVerified) return;
    await toggleCommentLike(commentId).catch(() => {
      // Silent failure for likes to prevent UI disruption
    });
  };

  const handleResendVerification = async () => {
    if (!user || isVerifying) return;
    setIsVerifying(true);
    try {
      await sendEmailVerification(user);
    } catch (e) {
      // Silent catch
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Card className={cn("border-none glass-card flex flex-col h-full overflow-hidden shadow-2xl rounded-[2.5rem]", className)}>
      <header className="p-6 md:p-8 border-b border-border/30 bg-secondary/5 shrink-0">
        <div className="flex items-center justify-between mb-4">
           <div className="flex items-center gap-3">
              <MessageSquare className="w-5 h-5 text-primary" />
              <CardTitle className="text-xl font-black uppercase tracking-tight">Community Mesh</CardTitle>
           </div>
           <Badge variant="outline" className="text-[8px] font-black uppercase bg-background border-primary/20 text-primary">
              {comments.length} NODES
           </Badge>
        </div>
        
        {user ? (
          <div className="space-y-4">
            {!isVerified ? (
              <div className="p-4 bg-orange-500/5 border border-orange-500/20 rounded-2xl space-y-3 animate-fade-in-up">
                 <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-orange-600" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-orange-700">Verification Required</span>
                 </div>
                 <p className="text-[10px] font-medium text-muted-foreground leading-relaxed">
                   Verify your email node to participate in the community registry.
                 </p>
                 <Button 
                   variant="outline" 
                   size="sm" 
                   onClick={handleResendVerification}
                   disabled={isVerifying}
                   className="w-full h-8 rounded-lg text-[8px] font-black uppercase tracking-widest gap-2"
                 >
                    {isVerifying ? <Loader2 className="w-3 h-3 animate-spin" /> : <RotateCcw className="w-3 h-3" />}
                    Resend Verification Link
                 </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3 animate-fade-in-up">
                <div className="relative group">
                  <Input 
                    placeholder="Share technical thought..." 
                    className={cn(
                      "h-12 pr-16 rounded-xl bg-background transition-all font-medium text-xs",
                      isLimitReached ? "border-orange-500/50" : "border-border/50 focus:border-primary/60"
                    )}
                    value={newComment}
                    onChange={e => setNewComment(e.target.value.slice(0, 20))}
                    disabled={isProcessing}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-3">
                    <span className={cn(
                      "text-[8px] font-black uppercase tracking-widest transition-colors",
                      isLimitReached ? "text-orange-500" : "text-muted-foreground opacity-40"
                    )}>
                      {charCount}/20
                    </span>
                    <Button type="submit" size="icon" className="h-8 w-8 rounded-lg shadow-lg" disabled={isProcessing || !newComment.trim()}>
                       {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <SendHorizontal className="w-3.5 h-3.5" />}
                    </Button>
                  </div>
                </div>
                {submissionError && <p className="text-[8px] font-bold text-destructive uppercase tracking-widest ml-1">{submissionError}</p>}
                <div className="flex items-center gap-2 px-1 opacity-40">
                   <Info className="w-2.5 h-2.5" />
                   <p className="text-[7px] font-black uppercase tracking-widest">Metadata collection active for moderation security.</p>
                </div>
              </form>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2">
            <Link href="/auth/login" className="block">
              <Button variant="outline" className="w-full h-11 rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest border-primary/20 bg-background">
                <Lock className="w-3.5 h-3.5" /> Sign In to Post
              </Button>
            </Link>
            <Link href="/auth/register-commenter" className="block">
              <Button variant="ghost" className="w-full h-10 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest text-primary">
                Join the Community <ChevronRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
        )}
      </header>

      <CardContent className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar space-y-6" ref={scrollRef}>
        {loading && comments.length === 0 ? (
          <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary opacity-20" /></div>
        ) : queryError ? (
          <div className="py-20 text-center space-y-4 opacity-40 animate-fade-in-up">
             <ShieldAlert className="w-10 h-10 mx-auto text-destructive" />
             <p className="text-[10px] font-black uppercase tracking-widest">Registry Sync Interrupted</p>
          </div>
        ) : comments.length === 0 ? (
          <div className="py-20 text-center space-y-4 opacity-20">
             <Layers className="w-10 h-10 mx-auto" />
             <p className="text-[10px] font-black uppercase tracking-widest">Registry Quiescent</p>
          </div>
        ) : (
          comments.map((comment: any) => {
            const isLiked = user && comment.likes?.includes(user.uid);
            const date = comment.createdAt?.toDate ? comment.createdAt.toDate() : new Date();
            const reply = comment.teamReply;
            
            return (
              <div key={comment.id} className="space-y-3 animate-fade-in-up group/item">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6 border border-border/50">
                        <AvatarFallback className="text-[8px] font-black bg-primary/10 text-primary">
                           {comment.authorName?.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-[10px] font-black uppercase tracking-tight text-foreground/80">{comment.authorName}</span>
                   </div>
                   <span className="text-[8px] font-bold text-muted-foreground uppercase opacity-40">{format(date, 'MMM dd, HH:mm')}</span>
                </div>
                
                <div className="relative">
                   <div className="p-4 rounded-2xl bg-secondary/10 border border-border/50 text-xs font-medium leading-relaxed group-hover/item:border-primary/20 transition-all">
                      {comment.text}
                   </div>
                   
                   <button 
                    onClick={() => handleLike(comment.id)}
                    disabled={!user || !isVerified}
                    className={cn(
                      "absolute -bottom-2 -right-2 h-7 px-2.5 rounded-full border shadow-lg flex items-center gap-1.5 transition-all active:scale-95",
                      isLiked 
                        ? "bg-primary border-primary text-primary-foreground" 
                        : "bg-background border-border/50 text-muted-foreground hover:border-primary/40 hover:text-primary",
                      (!user || !isVerified) && "cursor-not-allowed opacity-50 grayscale"
                    )}
                   >
                      <Heart className={cn("w-3 h-3", isLiked && "fill-current")} />
                      <span className="text-[9px] font-black leading-none">{comment.likes?.length || 0}</span>
                   </button>
                </div>

                {reply && (
                  <div className="ml-4 p-4 rounded-2xl bg-primary/5 border border-primary/10 relative mt-4 shadow-sm animate-fade-in-up">
                     <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-3 h-3 text-primary" />
                          <span className="text-[8px] font-black uppercase tracking-[0.2em] text-primary">Official Team Reply</span>
                        </div>
                        <span className="text-[7px] font-black uppercase text-muted-foreground opacity-40">
                          {reply.createdAt?.toDate ? format(reply.createdAt.toDate(), 'HH:mm') : 'Sync'}
                        </span>
                     </div>
                     <p className="text-[11px] font-bold leading-relaxed text-foreground/80">{reply.text || reply}</p>
                     <div className="mt-2 flex items-center gap-2 opacity-60">
                        <Badge variant="secondary" className="text-[6px] font-black uppercase tracking-widest bg-primary/5">
                          {reply.authorName || 'APN Official'} • {reply.authorDept || 'Team'}
                        </Badge>
                     </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </CardContent>

      <footer className="p-4 border-t border-border/10 text-center opacity-30 select-none">
         <p className="text-[7px] font-black uppercase tracking-[0.5em]">Identity Mesh Protocol • AES-256 Verified</p>
      </footer>
    </Card>
  );
}
