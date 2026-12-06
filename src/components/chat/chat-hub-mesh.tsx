'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  MessageSquare, 
  Search, 
  Plus, 
  User, 
  Briefcase, 
  Lock, 
  Loader2, 
  ChevronLeft, 
  ChevronRight,
  X, 
  Reply, 
  File as FileIcon, 
  Download, 
  SearchCode, 
  ShieldCheck, 
  Send,
  SendHorizontal,
  ChevronDown,
  UserCheck,
  CheckCircle2,
  Rocket,
  Gavel,
  Archive,
  Monitor,
  Smartphone,
  Globe,
  History,
  ExternalLink,
  UserPlus,
  MoreVertical,
  Layers,
  Terminal,
  RefreshCcw,
  AlertCircle,
  Copy,
  Mic,
  Square,
  Trash2,
  ClipboardList,
  FileEdit,
  Database,
  Check,
  Zap,
  Play,
  Pause,
  Volume2,
  Info,
  Target
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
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
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { useAudio } from '@/hooks/use-audio';
import { db } from '@/core/firebase/client';
import { 
  collection, 
  query, 
  orderBy, 
  limit, 
  onSnapshot,
  where,
  doc,
  updateDoc
} from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { 
  sendMessage, 
  initializeChatRoom, 
  markRoomAsRead, 
  setTypingStatus, 
  acceptHandoffMission,
  reassignMission,
  closeMission,
  recordRoomView,
  stopRoomView,
  initiateChatTransfer,
  acceptChatTransfer,
  declineChatTransfer
} from '@/app/actions/chat-ops';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { StatusIndicator } from '@/components/shared/status-indicator';

/**
 * APN Audio Player Node - STABILIZED v1.1
 * Custom technical player for voice mesh messages.
 */
function AudioPlayerNode({ url, isMe, timestamp }: { url: string; isMe: boolean; timestamp?: any }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) setDuration(audioRef.current.duration);
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const displayTime = timestamp ? format(timestamp.toDate(), 'HH:mm') : 'Sync';

  return (
    <div className={cn("flex flex-col gap-2", isMe ? "items-end" : "items-start")}>
      <div className={cn(
        "flex flex-col gap-4 p-5 min-w-[200px] md:min-w-[240px] shadow-xl relative",
        isMe ? "bg-primary text-primary-foreground rounded-[2rem] rounded-tr-none" : "bg-white border border-border/50 text-foreground rounded-[2rem] rounded-tl-none"
      )}>
        <div className="flex items-center gap-4">
          <button 
            onClick={togglePlay}
            className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-xl active:scale-95",
              isMe ? "bg-white text-primary" : "bg-primary text-white"
            )}
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>

          <div className="flex-1 space-y-2">
            <div className="h-6 w-full bg-current/5 rounded-full flex items-center justify-center relative overflow-hidden px-3">
               <div className={cn("h-full absolute left-0 top-0 transition-all duration-300 opacity-20", isMe ? "bg-white" : "bg-primary")} style={{ width: `${progress}%` }} />
               <span className="text-[7px] font-black uppercase tracking-[0.2em] relative z-10 opacity-60">
                 {isPlaying ? 'Streaming Mesh' : 'Audio Node Ready'}
               </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center pt-3 border-t border-current/10">
           <div className="flex items-center gap-2">
              <span className="text-[8px] font-black uppercase tracking-[0.2em] opacity-80">VOICE MESSAGE</span>
           </div>
        </div>

        <audio 
          ref={audioRef} 
          src={url} 
          onPlay={() => setIsPlaying(true)} 
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => setIsPlaying(false)}
          className="hidden"
        />
      </div>
      <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground opacity-40 px-2">
        {formatTime(audioRef.current?.currentTime || 0)} / {formatTime(duration)} • {displayTime}
      </span>
    </div>
  );
}

interface ChatHubMeshProps {
  initialRoomId?: string | null;
  showSidebar?: boolean;
}

export default function ChatHubMesh({ initialRoomId, showSidebar = true }: ChatHubMeshProps) {
  const { user } = useUser();
  const { toast } = useToast();
  const { triggerSound } = useAudio();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [activeRoomId, setActiveRoomId] = useState<string | null>(initialRoomId || null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [msgSearchQuery, setMsgSearchQuery] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [replyTo, setReplyTo] = useState<any>(null);
  const [isSearchingMessages, setIsSearchingMessages] = useState(false);
  const [isNewChatDialogOpen, setIsNewChatDialogOpen] = useState(false);
  const [isReassignDialogOpen, setIsReassignDialogOpen] = useState(false);
  const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false);
  const [isCreatingRoom, setIsCreatingRoom] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const [showContext, setShowContext] = useState(true);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [messagesError, setMessagesError] = useState<any>(null);

  // Voice Mesh State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const [transferTarget, setTransferTarget] = useState('');
  const [transferNote, setTransferNote] = useState('');

  const isStaff = profile?.roles?.some((r: string) => r !== 'CLIENT');

  const roomConstraints = useMemo(() => {
    if (!user) return [where('isDeleted', '==', true)];
    return [
      where('isDeleted', '==', false),
      where('participants', 'array-contains', user.uid),
      orderBy('updatedAt', 'desc')
    ];
  }, [user?.uid]);

  const { data: rooms, loading: roomsLoading, error: roomsError } = useQueryMesh<any>(
    'chatRooms', 
    roomConstraints, 
    50, 
    permissionsLoaded
  );
  
  const { data: staffMembers } = useQueryMesh<any>('staff_members', [where('isDeleted', '==', false)], 100, permissionsLoaded);

  useEffect(() => {
    if (initialRoomId) setActiveRoomId(initialRoomId);
  }, [initialRoomId]);

  useEffect(() => {
    if (!activeRoomId || !user || !db || !permissionsLoaded) return;

    let isMounted = true;
    markRoomAsRead(activeRoomId);
    recordRoomView(activeRoomId);
    setMessagesError(null);

    const q = query(
      collection(db, 'chatRooms', activeRoomId, 'messages'),
      where('isDeleted', '==', false),
      orderBy('timestamp', 'desc'),
      limit(100)
    );

    let unsubscribe: (() => void) = () => {};
    try {
      unsubscribe = onSnapshot(q, (snapshot) => {
        if (!isMounted || !snapshot) return;
        const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).reverse();
        
        const lastMsg = msgs[msgs.length - 1];
        if (lastMsg && lastMsg.senderId !== user.uid && !lastMsg.readBy?.includes(user.uid)) {
          triggerSound('RECEIVED');
          updateDoc(doc(db, 'chatRooms', activeRoomId, 'messages', lastMsg.id), {
            readBy: [...(lastMsg.readBy || []), user.uid]
          });
        }
        
        setMessages(msgs);
        setMessagesError(null);
        setTimeout(() => {
          if (isMounted) scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
        }, 100);
      }, (err) => {
        console.warn('[CHAT MESH] Sync Failure:', err.message);
        if (isMounted) setMessagesError(err);
      });
    } catch (e) {
      console.error('[CHAT MESH] Listener failure.');
    }

    return () => {
      isMounted = false;
      unsubscribe();
      stopRoomView(activeRoomId);
    };
  }, [activeRoomId, user?.uid, triggerSound, permissionsLoaded]);

  const isTypingRef = useRef<boolean>(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const handleTyping = () => {
    if (!activeRoomId || !user) return;
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      setTypingStatus(activeRoomId, true);
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setTypingStatus(activeRoomId, false);
      isTypingRef.current = false;
    }, 4000);
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeRoomId || !newMessage.trim() || !user) return;

    const content = newMessage.trim();
    setNewMessage('');
    setReplyTo(null);
    setIsSending(true);

    try {
      await sendMessage(activeRoomId, {
        senderName: user.displayName || 'System User',
        content,
        replyTo: replyTo?.id
      });
      triggerSound('SENT');
      setTypingStatus(activeRoomId, false);
      isTypingRef.current = false;
    } catch (e) {
      toast({ variant: 'destructive', title: 'Propagation Failed' });
    } finally {
      setIsSending(false);
    }
  };

  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast({ 
          variant: 'destructive', 
          title: 'Permission Refused', 
          description: 'Your browser or connection (non-HTTPS) does not support technical voice mesh protocols.' 
        });
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (audioBlob.size > 1000) {
           await handleVoiceSend(audioBlob);
        }
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      triggerSound('SENT');
    } catch (err: any) {
      const msg = err.name === 'NotAllowedError' ? 'Microphone access was denied by user.' : 'Identity node could not resolve audio device.';
      toast({ variant: 'destructive', title: 'Handshake Failed', description: msg });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const cancelRecording = () => {
     if (mediaRecorderRef.current) {
        mediaRecorderRef.current.onstop = null; 
        mediaRecorderRef.current.stop();
        setIsRecording(false);
        if (timerRef.current) clearInterval(timerRef.current);
        toast({ title: 'Recording Aborted' });
     }
  };

  const handleVoiceSend = async (blob: Blob) => {
    if (!activeRoomId || !user) return;
    setIsSending(true);
    try {
      const formData = new FormData();
      formData.append('file', new File([blob], `voice_${Date.now()}.webm`, { type: 'audio/webm' }));
      
      const uploadRes = await propagateMediaToRemote(formData, 'MEDIA');
      if (uploadRes.success && uploadRes.url) {
        await sendMessage(activeRoomId, {
          senderName: user.displayName || 'System User',
          content: 'Voice Message',
          type: 'audio',
          fileUrl: uploadRes.url
        });
        triggerSound('SENT');
      }
    } catch (e) {
      toast({ variant: 'destructive', title: 'Voice Propagation Failed' });
    } finally {
      setIsSending(false);
    }
  };

  const handleAcceptMissionNode = async () => {
    if (!activeRoomId || isAccepting) return;
    setIsAccepting(true);
    try {
       const result = await acceptHandoffMission(activeRoomId);
       if (result.success) {
          toast({ title: "Mission Accepted", description: "Identity node stabilized." });
       } else {
          toast({ variant: 'destructive', title: 'Handshake Refused', description: result.error });
       }
    } finally {
       setIsAccepting(false);
    }
  };

  const handleInitializeTransfer = async () => {
    if (!activeRoomId || !transferTarget || isTransferring) return;
    setIsTransferring(true);
    try {
      const res = await initiateChatTransfer(activeRoomId, transferTarget, transferNote);
      if (res.success) {
        toast({ title: "Transfer Initialized", description: "Waiting for recipient to accept responsibility." });
        setIsTransferDialogOpen(false);
        setTransferNote('');
        setTransferTarget('');
      }
    } finally {
      setIsTransferring(false);
    }
  };

  const handleAcceptTransfer = async () => {
    if (!activeRoomId || isAccepting) return;
    setIsAccepting(true);
    try {
      const res = await acceptChatTransfer(activeRoomId);
      if (res.success) {
        toast({ title: "Mission Accepted", description: "You are now the primary orchestrator." });
      }
    } finally {
      setIsAccepting(false);
    }
  };

  const handleDeclineTransfer = async () => {
    if (!activeRoomId || isProcessing) return;
    setIsProcessing('decline_transfer');
    try {
      const res = await declineChatTransfer(activeRoomId);
      if (res.success) toast({ title: "Transfer Refused" });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleCloseNode = async () => {
    if (!activeRoomId || isClosing) return;
    setIsClosing(true);
    try {
       const res = await closeMission(activeRoomId, true);
       if (res.success) toast({ title: "Mission Closed", description: "Node archived in registry." });
    } finally { setIsClosing(false); }
  };

  const handleReassignNode = async (targetUid: string) => {
    if (!activeRoomId || isProcessing) return;
    setIsProcessing('reassign');
    try {
       const res = await reassignMission(activeRoomId, targetUid);
       if (res.success) {
          toast({ title: "Mission Reassigned" });
          setIsReassignDialogOpen(false);
       }
    } finally {
      setIsProcessing(null);
    }
  };

  const activeRoom = rooms.find(r => r.id === activeRoomId);
  const isPendingHandoff = activeRoom?.metadata?.handoffStatus === 'PENDING';
  const isHandoffActive = activeRoom?.metadata?.handoffStatus === 'ACCEPTED';
  const isClosed = activeRoom?.metadata?.handoffStatus === 'CLOSED';
  const context = activeRoom?.metadata?.context || null;
  
  const transfer = activeRoom?.metadata?.transfer;
  const isTargetOfTransfer = transfer?.targetUid === user?.uid && transfer?.status === 'PENDING';
  const isOriginOfTransfer = transfer?.originUid === user?.uid && transfer?.status === 'PENDING';

  const filteredMessages = useMemo(() => {
    if (!msgSearchQuery) return messages;
    return messages.filter(m => m.content?.toLowerCase().includes(msgSearchQuery.toLowerCase()));
  }, [messages, msgSearchQuery]);

  const typingUsers = useMemo(() => {
    if (!activeRoom?.typing) return [];
    return Object.entries(activeRoom.typing)
      .filter(([uid, typing]) => typing && uid !== user?.uid)
      .map(([uid]) => staffMembers.find(s => s.uid === uid)?.name || 'Someone');
  }, [activeRoom, user?.uid, staffMembers]);

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaff) return null;
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (err as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up text-left shadow-2xl">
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
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2">
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
              <Copy className="w-4 h-4" /> Copy Error
           </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex gap-4 md:gap-8">
      {showSidebar && (
        <Card className={cn(
          "w-full lg:w-80 border-none glass-card flex flex-col shrink-0 overflow-hidden transition-all",
          activeRoomId ? "hidden lg:flex" : "flex"
        )}>
          <CardHeader className="p-4 md:p-6 border-b border-border/30 bg-secondary/5 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <CardTitle className="text-xl font-black tracking-tight uppercase">Registry</CardTitle>
              <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10" onClick={() => setIsNewChatDialogOpen(true)}>
                <Plus className="w-5 h-5" />
              </Button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input 
                placeholder="Query Channels..." 
                className="pl-9 h-10 text-xs rounded-xl"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
          </CardHeader>
          
          <CardContent className="flex-1 p-2 md:p-3 space-y-1 overflow-y-auto custom-scrollbar">
            {roomsLoading ? (
              <div className="flex flex-col items-center justify-center p-12 space-y-4 opacity-40">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                <p className="text-[8px] font-black uppercase tracking-widest">Syncing Mesh</p>
              </div>
            ) : roomsError ? (
               <div className="p-4 text-center space-y-6 animate-fade-in-up">
                  <AlertCircle className="w-8 h-8 text-destructive mx-auto" />
                  <p className="text-[10px] font-black uppercase tracking-tighter text-destructive">Registry Sync Interrupted</p>
                  {renderDiagnosticPanel(roomsError)}
                  <Button variant="outline" onClick={() => window.location.reload()} className="w-full h-10 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest border-border/50 shadow-xl">
                     <RotateCcw className="w-3.5 h-3.5" /> Retry Handshake
                  </Button>
               </div>
            ) : rooms.length === 0 ? (
              <div className="p-8 text-center space-y-4 opacity-40">
                <Layers className="w-8 h-8 mx-auto" />
                <p className="text-[9px] font-black uppercase tracking-widest leading-relaxed">No communication nodes resolved.</p>
              </div>
            ) : (
              rooms.filter(r => r.title?.toLowerCase().includes(searchQuery.toLowerCase())).map((room) => {
                const isSelected = activeRoomId === room.id;
                const Icon = room.type === 'PROJECT' ? Briefcase : room.type === 'DM' ? User : Zap;
                const unreadCount = room.unreadCounts?.[user?.uid || ''] || 0;
                const isPending = room.metadata?.handoffStatus === 'PENDING';

                return (
                  <button
                    key={room.id}
                    onClick={() => { setActiveRoomId(room.id); setIsSearchingMessages(false); }}
                    className={cn(
                      "w-full text-left p-3 rounded-xl transition-all flex items-center justify-between group relative",
                      isSelected ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : isPending ? "bg-accent/10 border-accent/20 border" : "hover:bg-secondary/10"
                    )}
                  >
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", isSelected ? "bg-white/20" : "bg-primary/10 text-primary")}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline">
                        <p className="font-bold text-sm truncate">{room.title || 'Direct Message'}</p>
                        {room.lastMessage && (
                          <span className={cn("text-[8px] uppercase font-black opacity-60 ml-2", isSelected ? "text-white" : "")}>
                            {format(room.lastMessage.timestamp?.toDate() || new Date(), 'HH:mm')}
                          </span>
                        )}
                      </div>
                      <p className={cn("text-[10px] font-medium truncate opacity-60", isSelected ? "text-white" : "text-muted-foreground")}>
                        {isPending ? 'URGENT: Awaiting Handover' : room.lastMessage ? `${room.lastMessage.senderName}: ${room.lastMessage.content}` : 'Initialization active...'}
                      </p>
                    </div>
                    {unreadCount > 0 && !isSelected && (
                      <Badge variant="destructive" className="absolute right-2 top-2 h-5 w-5 flex items-center justify-center p-0 rounded-full text-[8px] font-black">
                        {unreadCount}
                      </Badge>
                    )}
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>
      )}

      <Card className={cn(
        "flex-1 border-none glass-card flex flex-col overflow-hidden relative transition-all",
        !activeRoomId ? "hidden lg:flex" : "flex"
      )}>
        {!activeRoomId ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-6 opacity-40 p-8 text-center">
            <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center">
              <MessageSquare className="w-12 h-12 text-primary" />
            </div>
            <p className="text-sm font-black uppercase tracking-[0.2em]">Select Communication Node</p>
          </div>
        ) : (
          <>
            <CardHeader className="p-4 md:p-6 border-b border-border/30 bg-secondary/5 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2 md:gap-4">
                 <Button variant="ghost" size="icon" className="lg:hidden h-10 w-10" onClick={() => setActiveRoomId(null)}>
                    <ChevronLeft className="w-6 h-6" />
                 </Button>
                 <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    {activeRoom?.type === 'PROJECT' ? <Briefcase className="w-5 h-5 text-primary" /> : <Zap className="w-5 h-5 text-primary" />}
                 </div>
                 <div className="min-w-0">
                    <CardTitle className="text-lg font-black truncate">{activeRoom?.title || 'Active Channel'}</CardTitle>
                    <div className="flex items-center gap-2 mt-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.4)]" />
                      <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Registry Live</span>
                    </div>
                 </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" className={cn("rounded-xl h-10 w-10", showContext && "bg-primary/10 text-primary")} onClick={() => setShowContext(!showContext)}>
                  <Info className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon" className={cn("rounded-xl h-10 w-10", isSearchingMessages && "bg-primary/10 text-primary")} onClick={() => setIsSearchingMessages(!isSearchingMessages)}>
                  <SearchCode className="w-5 h-5" />
                </Button>
                {activeRoom?.metadata?.responderId === user?.uid && !isClosed && (
                   <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                         <Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-5 h-5" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56 glass-card p-2 rounded-2xl">
                         <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest px-4 py-2">Mission Ops</DropdownMenuLabel>
                         <DropdownMenuItem onClick={() => setIsTransferDialogOpen(true)} className="rounded-xl gap-3 font-bold text-xs"><ChevronRight className="w-4 h-4" /> Transfer Mission</DropdownMenuItem>
                         {hasPermission(APN_PERMISSIONS.USERS_LOCK) && (
                            <DropdownMenuItem onClick={() => setIsReassignDialogOpen(true)} className="rounded-xl gap-3 font-bold text-xs"><Gavel className="w-4 h-4" /> Admin Reassign</DropdownMenuItem>
                         )}
                         <DropdownMenuSeparator className="bg-border/30" />
                         <DropdownMenuItem onClick={handleCloseNode} className="rounded-xl gap-3 font-bold text-xs text-destructive"><Archive className="w-4 h-4" /> Close Mission</DropdownMenuItem>
                      </DropdownMenuContent>
                   </DropdownMenu>
                )}
              </div>
            </CardHeader>

            {isTargetOfTransfer && (
              <div className="p-6 bg-primary/5 border-b border-primary/20 animate-fade-in-up">
                 <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-start gap-5">
                       <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
                          <Rocket className="w-6 h-6 text-white" />
                       </div>
                       <div className="space-y-1">
                          <p className="text-sm font-black uppercase tracking-tight text-primary">Incoming Mission Transfer</p>
                          <p className="text-xs font-bold text-muted-foreground leading-relaxed italic">
                             "{transfer.contextNote}"
                          </p>
                       </div>
                    </div>
                    <div className="flex gap-3 shrink-0">
                       <Button variant="ghost" onClick={handleDeclineTransfer} disabled={!!isProcessing} className="h-11 rounded-xl font-black text-[10px] uppercase">Decline</Button>
                       <Button onClick={handleAcceptTransfer} disabled={isAccepting} className="h-11 px-8 rounded-xl bg-primary text-white font-black text-[10px] uppercase shadow-xl">
                          {isAccepting ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> : <CheckCircle2 className="w-3.5 h-3.5 mr-2" />}
                          Accept Responsibility
                       </Button>
                    </div>
                 </div>
              </div>
            )}

            {isOriginOfTransfer && (
              <div className="p-4 bg-secondary/10 border-b border-border/20 text-center flex items-center justify-center gap-4 animate-fade-in-up">
                 <Loader2 className="w-4 h-4 animate-spin text-primary" />
                 <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                    Transfer Mission Pending: Awaiting acceptance from target node.
                 </p>
              </div>
            )}

            {isPendingHandoff && isStaff && (
               <div className="p-6 bg-accent/10 border-b border-accent/20 flex flex-col md:flex-row items-center justify-between gap-6 animate-fade-in-up">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-2xl bg-accent/20 flex items-center justify-center border border-accent/30 text-accent">
                        <Rocket className="w-6 h-6" />
                     </div>
                     <div className="space-y-1">
                        <p className="text-sm font-black uppercase tracking-tight text-accent">Discovery Mission Pending</p>
                        <p className="text-[10px] font-medium text-muted-foreground uppercase leading-relaxed">A public visitor has requested technical handover assistance.</p>
                     </div>
                  </div>
                  <Button 
                    onClick={handleAcceptMissionNode} 
                    disabled={isAccepting}
                    className="rounded-xl px-8 h-11 bg-accent text-accent-foreground font-black uppercase text-[10px] tracking-widest shadow-lg shadow-accent/20"
                  >
                     {isAccepting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <UserCheck className="w-4 h-4 mr-2" />}
                     Accept Mission
                  </Button>
               </div>
            )}

            <div className="flex-1 flex overflow-hidden">
               <div className="flex-1 flex flex-col min-w-0">
                  <CardContent className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar space-y-6" ref={scrollRef}>
                    {messagesError ? (
                      <div className="py-24 text-center space-y-8 animate-fade-in-up">
                        <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
                        <div className="space-y-2">
                           <h4 className="text-lg font-black uppercase tracking-tight text-destructive">Message Mesh Interrupted</h4>
                        </div>
                        {renderDiagnosticPanel(messagesError)}
                      </div>
                    ) : filteredMessages.length === 0 ? (
                       <div className="h-full flex flex-col items-center justify-center opacity-20 text-center space-y-4">
                          <Layers className="w-12 h-12" />
                          <p className="text-xs font-black uppercase tracking-widest">No messages resolved in registry</p>
                       </div>
                    ) : filteredMessages.map((msg) => {
                      const isMe = msg.senderId === user?.uid;
                      const isSystem = msg.type === 'system';
                      const parentMsg = msg.replyTo ? messages.find(m => m.id === msg.replyTo) : null;

                      if (isSystem) {
                         return (
                           <div key={msg.id} className="flex justify-center py-4">
                              <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 px-6 py-2 rounded-full font-black text-[9px] uppercase tracking-[0.2em] shadow-sm">
                                 <ShieldCheck className="w-3 h-3 mr-2" /> {msg.content}
                              </Badge>
                           </div>
                         );
                      }

                      return (
                        <div key={msg.id} className={cn("flex flex-col", isMe ? "items-end" : "items-start")}>
                          <div className={cn("max-w-[85%] md:max-w-[70%] space-y-1.5", isMe ? "items-end" : "items-start")}>
                            {!isMe && <p className="text-[9px] font-black uppercase tracking-widest text-primary ml-1">{msg.senderName}</p>}
                            {parentMsg && (
                              <div className="bg-secondary/10 border-l-4 border-primary p-2 mb-1 rounded-r-xl opacity-60 text-[10px] italic">
                                 <p className="font-black uppercase text-[8px]">{parentMsg.senderName}</p>
                                 {parentMsg.content}
                              </div>
                            )}
                            <div className={cn("text-sm font-medium leading-relaxed shadow-lg overflow-hidden", isMe ? "bg-primary text-primary-foreground rounded-[2rem] rounded-tr-none" : "bg-card border border-border/50 rounded-[2rem] rounded-tl-none")}>
                              {msg.type === 'file' ? (
                                <div className="flex items-center gap-4 p-4 bg-black/5 rounded-2xl">
                                   <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center"><FileIcon className="w-5 h-5" /></div>
                                   <p className="text-xs font-bold truncate">{msg.fileName || 'Technical Artifact'}</p>
                                   <Button variant="ghost" size="icon" onClick={() => window.open(msg.fileUrl)} className="h-8 w-8"><Download className="w-4 h-4" /></Button>
                                </div>
                              ) : msg.type === 'audio' ? (
                                <AudioPlayerNode url={msg.fileUrl} isMe={isMe} timestamp={msg.timestamp} />
                              ) : (
                                <div className="p-3 md:p-4">{msg.content}</div>
                              )}
                            </div>
                            {msg.type !== 'audio' && (
                              <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground opacity-40 px-1">
                                {msg.timestamp ? format(msg.timestamp.toDate(), 'HH:mm') : 'Sync'}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {typingUsers.length > 0 && (
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary animate-pulse ml-1">
                         {typingUsers.join(', ')} synchronizing...
                      </div>
                    )}
                  </CardContent>

                  {!isClosed ? (
                    <footer className="p-4 md:p-6 border-t border-border/30 bg-secondary/5">
                      {replyTo && (
                        <div className="mb-4 p-3 bg-primary/5 border border-primary/20 rounded-xl flex items-center justify-between animate-fade-in-up">
                          <div className="flex items-center gap-3">
                              <Reply className="w-4 h-4 text-primary" />
                              <div className="text-[10px]">
                                <p className="font-black uppercase tracking-widest opacity-60">Replying to {replyTo.senderName}</p>
                                <p className="font-medium truncate text-muted-foreground">{replyTo.content}</p>
                              </div>
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => setReplyTo(null)} className="h-6 w-6"><X className="w-3 h-3" /></Button>
                        </div>
                      )}

                      <div className="flex gap-2 md:gap-4 items-center">
                        <div className="flex-1 relative">
                          <Input 
                            placeholder={isRecording ? "Recording Audio Mesh..." : "Enter message..."} 
                            className={cn(
                               "h-12 md:h-14 rounded-xl md:rounded-2xl pr-12 bg-background border-border/50 font-medium text-sm transition-all",
                               isRecording && "ring-2 ring-destructive border-destructive"
                            )}
                            value={newMessage}
                            onChange={e => { setNewMessage(e.target.value); handleTyping(); }}
                            onKeyDown={e => e.key === 'Enter' && handleSend()}
                            disabled={isRecording}
                          />
                          <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
                            <Button type="button" onClick={handleSend} size="icon" disabled={isSending || !newMessage.trim() || isRecording} className="h-9 w-9 md:h-10 md:w-10 rounded-xl shadow-lg">
                              {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <SendHorizontal className="w-4 h-4" />}
                            </Button>
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                           {isRecording ? (
                             <div className="flex gap-2 animate-fade-in-up">
                                <Badge variant="destructive" className="h-14 px-6 rounded-2xl gap-3 animate-pulse flex items-center">
                                   <div className="w-2 h-2 rounded-full bg-white animate-ping" />
                                   <span className="font-mono text-sm">{Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}</span>
                                </Badge>
                                <Button onClick={stopRecording} variant="destructive" size="icon" className="h-14 w-14 rounded-2xl shadow-xl">
                                   <Square className="w-6 h-6 fill-current" />
                                </Button>
                                <Button onClick={cancelRecording} variant="outline" size="icon" className="h-14 w-14 rounded-2xl border-destructive/20 text-destructive hover:bg-destructive/5">
                                   <Trash2 className="w-6 h-6" />
                                </Button>
                             </div>
                           ) : (
                             <Button 
                               type="button" 
                               onClick={startRecording}
                               disabled={isSending}
                               className="h-12 md:h-14 w-12 md:w-14 rounded-xl md:rounded-2xl bg-primary/10 border-2 border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground transition-all shadow-xl hover:shadow-primary/20 active:scale-95"
                               title="Record Voice Message"
                             >
                                <Mic className="w-6 h-6" />
                             </Button>
                           )}
                        </div>
                      </div>
                    </footer>
                  ) : (
                    <footer className="p-10 border-t border-border/30 bg-secondary/10 text-center space-y-4">
                       <Lock className="w-10 h-10 text-muted-foreground/30 mx-auto" />
                       <p className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">Registry Session Closed</p>
                       <p className="text-[10px] font-medium text-muted-foreground/60">This discovery mission has reached its technical terminus.</p>
                    </footer>
                  )}
               </div>

               {showContext && isStaff && (
                 <aside className="hidden xl:flex w-80 flex-col bg-secondary/5 border-l border-border/30 animate-in slide-in-from-right duration-300">
                    <header className="p-6 border-b border-border/30 flex items-center gap-3">
                       <History className="w-4 h-4 text-primary" />
                       <h3 className="text-[10px] font-black uppercase tracking-widest">Conversation Intelligence</h3>
                    </header>
                    <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                       {activeRoom ? (
                         <>
                           <div className="space-y-6">
                              <div className="p-5 bg-background/50 rounded-2xl border border-border/50 space-y-4">
                                 <div className="flex items-center justify-between">
                                    <p className="text-[9px] font-black uppercase text-muted-foreground">Technical Origin</p>
                                    <StatusIndicator status={activeRoom.metadata?.handoffStatus || 'INTERNAL'} label={activeRoom.metadata?.handoffStatus || 'INTERNAL'} showDot={false} className="h-4" />
                                 </div>
                                 <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                       <Globe className="w-4 h-4 text-primary" />
                                       <span className="text-[11px] font-bold">{context?.country || 'Unknown'}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                       {context?.deviceCategory === 'MOBILE' ? <Smartphone className="w-4 h-4 text-primary" /> : <Monitor className="w-4 h-4 text-primary" />}
                                       <span className="text-[11px] font-bold uppercase">{context?.deviceCategory || 'Registry Node'}</span>
                                    </div>
                                 </div>
                              </div>

                              {context?.entryPage && (
                                <div className="space-y-2">
                                  <p className="text-[9px] font-black uppercase text-muted-foreground ml-1">Entry Node</p>
                                  <div className="p-4 bg-secondary/10 rounded-xl border border-border/50 group">
                                      <p className="text-[10px] font-medium text-primary break-all line-clamp-2 italic">"{context.entryPage}"</p>
                                  </div>
                                </div>
                              )}
                           </div>

                           <div className="space-y-6">
                              <h4 className="text-[9px] font-black uppercase tracking-widest text-primary border-b border-primary/20 pb-2">Mission Timeline</h4>
                              <div className="space-y-6 relative ml-2">
                                 <div className="absolute left-[7px] top-2 bottom-2 w-[1px] bg-border/40" />
                                 
                                 <div className="relative flex items-start gap-4">
                                    <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center shrink-0 mt-1 shadow-lg z-10">
                                       <div className="w-1.5 h-1.5 rounded-full bg-white" />
                                    </div>
                                    <div className="min-w-0">
                                       <p className="text-[10px] font-black uppercase">Initialization</p>
                                       <p className="text-[9px] font-medium text-muted-foreground">{activeRoom.createdAt ? format(activeRoom.createdAt.toDate(), 'HH:mm:ss') : 'Recently'}</p>
                                    </div>
                                 </div>

                                 {activeRoom.metadata?.handoffSummary && (
                                    <div className="relative flex items-start gap-4">
                                       <div className="w-4 h-4 rounded-full bg-accent flex items-center justify-center shrink-0 mt-1 shadow-lg z-10">
                                          <Target className="w-2.5 h-2.5 text-white" />
                                       </div>
                                       <div className="min-w-0">
                                          <p className="text-[10px] font-black uppercase">Technical Brief Created</p>
                                          <p className="text-[9px] font-medium text-muted-foreground line-clamp-2">Project discovery summary stabilized.</p>
                                       </div>
                                    </div>
                                 )}

                                 {isHandoffActive && (
                                    <div className="relative flex items-start gap-4">
                                       <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center shrink-0 mt-1 shadow-lg z-10">
                                          <UserCheck className="w-2.5 h-2.5 text-white" />
                                       </div>
                                       <div className="min-w-0">
                                          <p className="text-[10px] font-black uppercase">Orchestrator Joined</p>
                                          <p className="text-[9px] font-medium text-muted-foreground">Handover successfully executed.</p>
                                       </div>
                                 </div>
                                 )}

                                 {isClosed && (
                                    <div className="relative flex items-start gap-4">
                                       <div className="w-4 h-4 rounded-full bg-slate-400 flex items-center justify-center shrink-0 mt-1 shadow-lg z-10">
                                          <Archive className="w-2.5 h-2.5 text-white" />
                                       </div>
                                       <div className="min-w-0">
                                          <p className="text-[10px] font-black uppercase">Session Terminus</p>
                                          <p className="text-[9px] font-medium text-muted-foreground">Mission registry archived.</p>
                                       </div>
                                    </div>
                                 )}
                              </div>
                           </div>
                         </>
                       ) : (
                         <div className="flex flex-col items-center justify-center h-48 opacity-30 text-center space-y-4">
                            <Layers className="w-10 h-10" />
                            <p className="text-[9px] font-black uppercase">No Context Registry Resolved</p>
                         </div>
                       )}
                    </div>
                    <footer className="p-6 pt-0">
                       <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20 flex gap-3">
                          <ShieldCheck className="w-4 h-4 text-primary" />
                          <p className="text-[8px] font-bold text-muted-foreground uppercase leading-relaxed tracking-wider">
                             Privacy Sentinel: Raw IP nodes are forensicially masked from personnel viewports.
                          </p>
                       </div>
                    </footer>
                 </aside>
               )}
            </div>
          </>
        )}
      </Card>

      <Dialog open={isTransferDialogOpen} onOpenChange={setIsTransferDialogOpen}>
        <DialogContent className="glass-card border-none max-xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <Send className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">Transfer Mission</DialogTitle>
             <DialogDescription className="text-center font-medium">Select a team member to take responsibility for this discovery node.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-8">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-primary ml-1">Select Technical Lead</Label>
                <Select value={transferTarget} onValueChange={v => setTransferTarget(v)}>
                   <SelectTrigger className="h-12 rounded-xl">
                      <SelectValue placeholder="Select Recipient Node" />
                   </SelectTrigger>
                   <SelectContent className="rounded-xl">
                      {staffMembers.filter(s => s.uid !== user?.uid).map(member => (
                        <SelectItem key={member.uid} value={member.uid}>
                           <div className="flex items-center gap-3">
                              <Avatar className="h-6 w-6">
                                 <AvatarImage src={normalizeStorageUrl(member.photoURL)} />
                                 <AvatarFallback className="text-[8px] font-black">{member.name?.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <span className="font-bold">{member.name}</span>
                           </div>
                        </SelectItem>
                      ))}
                   </SelectContent>
                </Select>
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-primary ml-1">Technical Brief (Private Note)</Label>
                <Textarea 
                  placeholder="Provide context for the new orchestrator..." 
                  value={transferNote}
                  onChange={e => setTransferNote(e.target.value)}
                  className="min-h-[120px] rounded-2xl"
                />
             </div>

             <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4">
                <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                  Responsibility remains with the current owner until the transfer is accepted. The visitor will see the name change only after acceptance.
                </p>
             </div>
          </div>

          <DialogFooter className="gap-3">
             <Button variant="ghost" onClick={() => setIsTransferDialogOpen(false)} className="rounded-xl">Abort</Button>
             <Button 
                onClick={handleInitializeTransfer} 
                disabled={isTransferring || !transferTarget} 
                className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white"
             >
                {isTransferring ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <UserPlus className="w-4 h-4 mr-2" />}
                Initiate Transfer
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isReassignDialogOpen} onOpenChange={setIsReassignDialogOpen}>
        <DialogContent className="glass-card border-none max-lg rounded-[2.5rem] p-12 shadow-3xl">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <Gavel className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">Admin Reassignment</DialogTitle>
             <DialogDescription className="text-center font-medium">Select a new technical orchestrator for this discovery node.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-3 max-h-[40vh] overflow-y-auto custom-scrollbar pr-2">
             {staffMembers.filter(s => s.uid !== user?.uid).map((member: any) => (
               <button
                key={member.uid}
                onClick={() => handleReassignNode(member.uid)}
                disabled={!!isProcessing}
                className="w-full flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 hover:bg-primary/5 transition-all group"
               >
                 <div className="flex items-center gap-4">
                    <Avatar className="h-10 w-10 border-2 border-primary/10 rounded-xl">
                       <AvatarImage src={normalizeStorageUrl(member.photoURL)} className="object-cover" />
                       <AvatarFallback className="font-black bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="text-left">
                       <p className="font-bold text-sm group-hover:text-primary transition-colors">{member.name}</p>
                       <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{member.designation}</p>
                    </div>
                 </div>
                 <ChevronRight className="w-4 h-4 opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
               </button>
             ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isNewChatDialogOpen} onOpenChange={setIsNewChatDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <MessageSquare className="w-8 h-8 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">New Conversation</DialogTitle>
             <DialogDescription className="text-center font-medium">Select a personnel node to initialize a direct communication mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-3 max-h-[40vh] overflow-y-auto custom-scrollbar pr-2">
             {staffMembers.filter(s => s.uid !== user?.uid).map((member: any) => (
               <button
                key={member.uid}
                onClick={() => {
                  setIsCreatingRoom(true);
                  initializeChatRoom({
                    type: 'DM',
                    participants: [user!.uid, member.uid],
                    title: member.name
                  }).then(res => {
                    if (res.success) {
                      setActiveRoomId(res.roomId!);
                      setIsNewChatDialogOpen(false);
                    }
                    setIsCreatingRoom(false);
                  });
                }}
                disabled={isCreatingRoom}
                className="w-full flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 hover:bg-primary/5 transition-all group"
               >
                 <div className="flex items-center gap-4">
                    <Avatar className="h-10 w-10 border-2 border-primary/10 rounded-xl">
                       <AvatarImage src={normalizeStorageUrl(member.photoURL)} className="object-cover" />
                       <AvatarFallback className="font-black bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="text-left">
                       <p className="font-bold text-sm group-hover:text-primary transition-colors">{member.name}</p>
                       <p className="text-[9px] font-black uppercase tracking-widest">{member.designation}</p>
                    </div>
                 </div>
                 <ChevronRight className="w-4 h-4 opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
               </button>
             ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
