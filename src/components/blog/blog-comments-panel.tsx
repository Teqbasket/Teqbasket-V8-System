'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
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
  Info,
  AlertCircle,
  Terminal,
  ExternalLink,
  Copy,
  Mail
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useUser } from '@/hooks/use-user';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { postComment, toggleCommentLike } from '@/app/actions/blog-comments';
import { reportAuthSuccess } from '@/app/actions/auth-security';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { where, orderBy } from 'firebase/firestore';
import Link from 'next/link';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '@/core/firebase/client';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';
import { StatusIndicator } from '@/components/shared/status-indicator';

/**
 * APN Blog Community Hub - GOOGLE AUTH OPTIMIZED v21.1
 * Orchestrates real-time comments with account standing verification.
 * FIXED: Resolved icon hallucination (ShieldX -> ShieldAlert).
 */

interface BlogCommentsPanelProps {
  postId: string;
  className?: string;
}

export function BlogCommentsPanel({ postId, className }: BlogCommentsPanelProps) {
  const { user } = useUser();
  const { toast } = useToast();
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const [newComment, setNewComment] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');
  const isSuspended = profile?.status === 'suspended';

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

  const handleGoogleSignIn = async () => {
    if (!auth) return;
    setIsProcessing(true);
    setSubmissionError(null);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const authUser = result.user;
      
      const idToken = await authUser.getIdToken();
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      
      if (!res.ok) throw new Error('Session Handshake Failure.');

      const successData = await reportAuthSuccess(authUser.uid);
      if (!successData.success) throw new Error(successData.error);
      
      toast({ 
        title: "Identity Synchronized", 
        description: "You are now signed in as a community member." 
      });
    } catch (e: any) {
      if (e.code === 'auth/popup-blocked') {
        setSubmissionError('Popup blocked. Please allow popups to initialize sign-in.');
      } else if (e.code === 'auth/popup-closed-by-user') {
        setSubmissionError('Sign-in cancelled. Please retry the handshake.');
      } else {
        setSubmissionError(e.message || 'Authentication mesh failure.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionError(null);
    if (!user || !newComment.trim() || charCount > 20) return;
    
    if (isSuspended) {
      setSubmissionError('Action Refused: Your account standing has been restricted.');
      return;
    }

    setIsProcessing(true);
    try {
      const result = await postComment(postId, newComment);
      if (result.success) {
        setNewComment('');
        toast({ title: "Comment Posted", description: "Your thought has been stabilized." });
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
    if (!user || isSuspended) return;
    await toggleCommentLike(commentId).catch(() => {});
  };

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (err as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-6 p-6 bg-destructive/5 rounded-2xl border border-destructive/20 space-y-4 text-left max-w-md mx-auto animate-fade-in-up">
        <div className="flex items-center gap-3 border-b border-destructive/10 pb-3">
           <Terminal className="w-4 h-4 text-destructive" />
           <h4 className="text-[10px] font-black uppercase tracking-widest text-destructive">Diagnostic Sentinel</h4>
        </div>
        <div className="p-3 bg-background/5 rounded-xl border border-destructive/10">
           <p className="text-[11px] font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
        </div>
        <div className="flex flex-wrap gap-3">
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[9px] tracking-widest rounded-lg h-9 px-4 gap-2">
                <ExternalLink className="w-3.5 h-3.5" /> Initialize Index
             </Button>
           )}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-lg border-destructive/20 text-destructive h-9 px-4 gap-2 text-[9px] font-black uppercase tracking-widest">
              <Copy className="w-3.5 h-3.5" /> Copy Details
           </Button>
        </div>
      </div>
    );
  };

  return (
    <Card className={cn("border-none glass-card flex flex-col h-full overflow-hidden shadow-2xl rounded-[2.5rem]", className)} aria-label="Blog comments section">
      <header className="p-6 md:p-8 border-b border-border/30 bg-secondary/5 shrink-0">
        <div className="flex items-center justify-between mb-4">
           <div className="flex items-center gap-3">
              <MessageSquare className="w-5 h-5 text-primary" aria-hidden="true" />
              <CardTitle className="text-xl font-black uppercase tracking-tight">Community Mesh</CardTitle>
           </div>
           {!loading && !queryError && (
             <Badge variant="outline" className="text-[8px] font-black uppercase bg-background border-primary/20 text-primary">
                {comments.length} NODES
             </Badge>
           )}
        </div>
        
        {user ? (
          <div className="space-y-4">
            {isSuspended ? (
              <div className="p-4 bg-destructive/5 border border-destructive/20 rounded-2xl flex items-start gap-3 animate-fade-in-up">
                 <ShieldAlert className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                 <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-destructive tracking-widest">Identity Sanction Active</p>
                    <p className="text-[9px] font-medium text-muted-foreground leading-relaxed uppercase">
                      Access to community propagation has been restricted for this identity node.
                    </p>
                 </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3 animate-fade-in-up" aria-label="Post a comment">
                <div className="relative group">
                  <Input 
                    placeholder="Share technical thought..." 
                    aria-label="Your comment"
                    className={cn(
                      "h-12 pr-16 rounded-xl bg-background transition-all font-medium text-xs",
                      isLimitReached ? "border-orange-500/50" : "border-border/50 focus:border-primary/60"
                    )}
                    value={newComment}
                    onChange={e => setNewComment(e.target.value.slice(0, 20))}
                    disabled={isProcessing}
                    maxLength={20}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-3">
                    <span 
                      className={cn(
                        "text-[8px] font-black uppercase tracking-widest transition-colors",
                        isLimitReached ? "text-orange-500" : "text-muted-foreground opacity-40"
                      )}
                      aria-live="polite"
                    >
                      {charCount}/20
                    </span>
                    <Button type="submit" size="icon" className="h-8 w-8 rounded-lg shadow-lg" disabled={isProcessing || !newComment.trim()} aria-label="Send comment">
                        {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <SendHorizontal className="w-3.5 h-3.5" />}
                    </Button>
                  </div>
                </div>
                {submissionError && <p className="text-[8px] font-bold text-destructive uppercase tracking-widest ml-1" role="alert">{submissionError}</p>}
              </form>
            )}
          </div>
        ) : (
          <div className="space-y-4 animate-fade-in-up">
            <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest text-center px-4">
               Sign in to stabilize your profile and participate in the community mesh.
            </p>
            <div className="grid grid-cols-1 gap-2">
              <Button 
                onClick={handleGoogleSignIn} 
                disabled={isProcessing}
                className="w-full h-11 rounded-xl gap-3 font-black uppercase text-[10px] tracking-widest shadow-xl bg-white text-black border border-border/50 hover:bg-slate-50"
              >
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                )}
                Continue with Google
              </Button>
              {submissionError && (
                <p className="text-[8px] font-bold text-destructive uppercase tracking-widest text-center animate-shake" role="alert">
                  {submissionError}
                </p>
              )}
            </div>
          </div>
        )}
      </header>

      <CardContent className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar space-y-6" ref={scrollRef}>
        {loading && comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-40 animate-pulse">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-[10px] font-black uppercase tracking-widest">Syncing Registry...</p>
          </div>
        ) : queryError ? (
          <div className="py-12 text-center space-y-8 animate-fade-in-up">
             <div className="w-16 h-16 bg-destructive/10 rounded-2xl flex items-center justify-center border border-destructive/20 mx-auto">
                <AlertCircle className="w-8 h-8 text-destructive" />
             </div>
             <div className="space-y-2">
                <h4 className="text-base font-black uppercase tracking-tight text-destructive">Discovery Mesh Failed</h4>
                <p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[200px] mx-auto">
                   Unable to resolve the community mesh. Registry handshake interrupted.
                </p>
             </div>
             {renderDiagnosticPanel(queryError)}
             <Button 
                variant="outline" 
                onClick={() => window.location.reload()} 
                className="h-10 px-8 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2 mx-auto border-border/50 hover:bg-secondary/5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retry Handshake
             </Button>
          </div>
        ) : comments.length === 0 ? (
          <div className="py-20 text-center space-y-4 opacity-30">
             <Layers className="w-10 h-10 mx-auto text-muted-foreground" />
             <p className="text-[10px] font-black uppercase tracking-widest">Registry Quiescent</p>
             <p className="text-[9px] font-medium max-w-[180px] mx-auto">Be the first to stabilize a technical thought on this post.</p>
          </div>
        ) : (
          <div className="space-y-6" role="feed" aria-label="User comments">
            {comments.map((comment: any) => {
              const isLiked = user && comment.likes?.includes(user.uid);
              const date = comment.createdAt?.toDate ? comment.createdAt.toDate() : new Date();
              const reply = comment.teamReply;
              
              return (
                <article key={comment.id} className="space-y-3 animate-fade-in-up group/item" aria-label={`Comment by ${comment.authorName}`}>
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6 border border-border/50">
                          <AvatarFallback className="text-[8px] font-black bg-primary/10 text-primary">
                             {comment.authorName?.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-[10px] font-black uppercase tracking-tight text-foreground/80">{comment.authorName}</span>
                     </div>
                     <time className="text-[8px] font-bold text-muted-foreground uppercase opacity-40" dateTime={date.toISOString()}>
                       {format(date, 'MMM dd, HH:mm')}
                     </time>
                  </div>
                  
                  <div className="relative">
                     <div className="p-4 rounded-2xl bg-secondary/10 border border-border/50 text-xs font-medium leading-relaxed group-hover/item:border-primary/20 transition-all">
                        {comment.text}
                     </div>
                     
                     <button 
                      onClick={() => handleLike(comment.id)}
                      disabled={!user || isSuspended}
                      className={cn(
                        "absolute -bottom-2 -right-2 h-7 px-2.5 rounded-full border shadow-lg flex items-center gap-1.5 transition-all active:scale-95",
                        isLiked 
                          ? "bg-primary border-primary text-primary-foreground" 
                          : "bg-background border-border/50 text-muted-foreground hover:border-primary/40 hover:text-primary",
                        (!user || isSuspended) && "cursor-not-allowed opacity-50 grayscale"
                      )}
                      aria-label={isLiked ? "Unlike comment" : "Like comment"}
                     >
                        <Heart className={cn("w-3 h-3", isLiked && "fill-current")} aria-hidden="true" />
                        <span className="text-[9px] font-black leading-none">{comment.likes?.length || 0}</span>
                     </button>
                  </div>

                  {reply && (
                    <div className="ml-4 p-4 rounded-2xl bg-primary/5 border border-primary/10 relative mt-4 shadow-sm animate-fade-in-up" role="note" aria-label="Team reply">
                       <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <ShieldCheck className="w-3 h-3 text-primary" aria-hidden="true" />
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
                </article>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
