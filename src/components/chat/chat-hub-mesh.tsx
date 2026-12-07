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
  ShieldCheck, 
  Shield,
  ShieldAlert,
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
  Target,
  ArrowUpRight,
  LayoutGrid,
  Menu,
  Move,
  Save
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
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
  
  // NEW: Technical Orchestration Processing Node
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  // New Chat Dialog State
  const [isNewChatDialogOpen, setIsNewChatDialogOpen] = useState(false);
  const [newChatForm, setNewChatForm] = useState({
    title: '',
    type: 'INTERNAL' as any,
    participants: [] as string[]
  });

  const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const [showContext, setShowContext] = useState(true);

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

  const { data: rooms, loading: roomsLoading } = useQueryMesh<any>('chatRooms', roomConstraints, 50, permissionsLoaded);
  const { data: staffMembers } = useQueryMesh<any>('staff_members', [where('isDeleted', '==', false)], 100, permissionsLoaded);

  useEffect(() => {
    if (initialRoomId) setActiveRoomId(initialRoomId);
  }, [initialRoomId]);

  useEffect(() => {
    if (!activeRoomId || !user || !db || !permissionsLoaded) return;

    let isMounted = true;
    markRoomAsRead(activeRoomId);
    recordRoomView(activeRoomId);

    const q = query(
      collection(db, 'chatRooms', activeRoomId, 'messages'),
      where('isDeleted', '==', false),
      orderBy('timestamp', 'desc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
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
      setTimeout(() => {
        if (isMounted) scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
      }, 100);
    });

    return () => {
      isMounted = false;
      unsubscribe();
      stopRoomView(activeRoomId);
    };
  }, [activeRoomId, user?.uid, triggerSound, permissionsLoaded]);

  const handleTyping = () => {
    if (!activeRoomId || !user) return;
    setTypingStatus(activeRoomId, true);
    setTimeout(() => setTypingStatus(activeRoomId, false), 3000);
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
    } catch (e) {
      toast({ variant: 'destructive', title: 'Propagation Failed' });
    } finally {
      setIsSending(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await handleVoiceSend(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
      toast({ title: "Recording Active", description: "Audio ingestion node initialized." });
    } catch (err: any) {
      console.error('[CHAT KERNEL] Mic Anomaly:', err);
      let msg = "Could not stabilize audio node.";
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        msg = "Microphone access denied. Please verify your browser permission mesh.";
      }
      toast({ variant: 'destructive', title: 'Mic Access Refused', description: msg });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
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
    } finally { setIsSending(false); }
  };

  const handleAcceptMissionNode = async () => {
    if (!activeRoomId) return;
    setIsAccepting(true);
    try {
       const result = await acceptHandoffMission(activeRoomId);
       if (result.success) toast({ title: "Mission Accepted" });
    } finally { setIsAccepting(false); }
  };

  const handleInitializeTransfer = async () => {
    if (!activeRoomId || !transferTarget) return;
    setIsTransferring(true);
    try {
      const res = await initiateChatTransfer(activeRoomId, transferTarget, transferNote);
      if (res.success) {
        toast({ title: "Transfer Initialized", description: "Identity node notified of mission handover." });
        setIsTransferDialogOpen(false);
        setTransferTarget('');
        setTransferNote('');
      } else {
        toast({ variant: "destructive", title: "Handshake Refused", description: res.error });
      }
    } finally { setIsTransferring(false); }
  };

  const handleAcceptTransfer = async () => {
    if (!activeRoomId) return;
    setIsProcessing('accept_transfer');
    try {
      const res = await acceptChatTransfer(activeRoomId);
      if (res.success) {
        toast({ title: "Mission Handover Complete", description: "You are now the primary orchestrator." });
      }
    } finally { setIsProcessing(null); }
  };

  const handleDeclineTransfer = async () => {
    if (!activeRoomId) return;
    setIsProcessing('decline_transfer');
    try {
      const res = await declineChatTransfer(activeRoomId);
      if (res.success) {
        toast({ title: "Transfer Refused", description: "Origin identity node has been notified." });
      }
    } finally { setIsProcessing(null); }
  };

  const handleCloseNode = async () => {
    if (!activeRoomId) return;
    if (!confirm('EXECUTE MISSION TERMINUS? This will close the discovery session.')) return;
    
    setIsClosing(true);
    try {
       const res = await closeMission(activeRoomId, true);
       if (res.success) {
          toast({ title: "Mission Terminus Reached", description: "Discovery session clinically closed." });
       }
    } finally { setIsClosing(false); }
  };

  const handleCreateNewChat = async () => {
    if (!user || isProcessing === 'create_chat') return;
    setIsProcessing('create_chat');
    try {
      const result = await initializeChatRoom({
        title: newChatForm.title,
        type: newChatForm.type,
        participants: newChatForm.participants,
        isInternalOnly: newChatForm.type === 'INTERNAL'
      });

      if (result.success && result.roomId) {
        toast({ title: "Channel Initialized" });
        setActiveRoomId(result.roomId);
        setIsNewChatDialogOpen(false);
        setNewChatForm({ title: '', type: 'INTERNAL', participants: [] });
      } else {
        toast({ variant: "destructive", title: "Creation Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const toggleParticipantSelection = (uid: string) => {
    setNewChatForm(prev => {
      const current = prev.participants;
      const updated = current.includes(uid) 
        ? current.filter(id => id !== uid) 
        : [...current, uid];
      return { ...prev, participants: updated };
    });
  };

  const activeRoom = rooms.find(r => r.id === activeRoomId);
  const isPendingHandoff = activeRoom?.metadata?.handoffStatus === 'PENDING';
  const isClosed = activeRoom?.metadata?.handoffStatus === 'CLOSED';
  
  const transfer = activeRoom?.metadata?.transfer;
  const isTransferPendingForMe = transfer?.status === 'PENDING' && transfer?.targetUid === user?.uid;

  const filteredMessages = useMemo(() => msgSearchQuery ? messages.filter(m => m.content?.toLowerCase().includes(msgSearchQuery.toLowerCase())) : messages, [messages, msgSearchQuery]);

  return (
    <div className="h-full flex gap-4 md:gap-8">
      {showSidebar && (
        <Card className={cn(
          "w-full lg:w-80 border-none glass-card flex flex-col shrink-0 overflow-hidden",
          activeRoomId ? "hidden lg:flex" : "flex"
        )}>
          <CardHeader className="p-4 md:p-6 border-b border-border/30 bg-secondary/5 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <CardTitle className="text-xl font-black uppercase tracking-tight">Registry</CardTitle>
              <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10" onClick={() => setIsNewChatDialogOpen(true)}><Plus className="w-5 h-5" /></Button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input placeholder="Query Channels..." className="pl-9 h-10 text-xs rounded-xl" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-2 md:p-3 space-y-1 overflow-y-auto custom-scrollbar">
            {roomsLoading ? (
              <div className="flex justify-center p-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
            ) : rooms.filter(r => !searchQuery || r.title?.toLowerCase().includes(searchQuery.toLowerCase())).map((room) => (
              <button
                key={room.id}
                onClick={() => { setActiveRoomId(room.id); setIsSearchingMessages(false); }}
                className={cn(
                  "w-full text-left p-3 rounded-xl transition-all flex items-center justify-between group",
                  activeRoomId === room.id ? "bg-primary text-white shadow-lg" : "hover:bg-secondary/10"
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", activeRoomId === room.id ? "bg-white/20" : "bg-primary/10 text-primary")}>
                    {room.type === 'PROJECT' ? <Briefcase className="w-5 h-5" /> : room.type === 'DM' ? <User className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">{room.title || 'Direct Message'}</p>
                    <p className={cn("text-[10px] truncate opacity-60", activeRoomId === room.id ? "text-white" : "text-muted-foreground")}>{room.lastMessage?.content || 'Initializing...'}</p>
                  </div>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>
      )}

      <Card className={cn(
        "flex-1 border-none glass-card flex flex-col overflow-hidden relative transition-all",
        !activeRoomId ? "hidden lg:flex" : "flex"
      )}>
        {!activeRoomId ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-6 opacity-40 text-center p-8"><MessageSquare className="w-12 h-12 text-primary" /><p className="text-sm font-black uppercase">Select Communication Node</p></div>
        ) : (
          <>
            <header className="p-4 md:p-6 border-b border-border/30 bg-secondary/5 flex flex-row items-center justify-between">
              <div className="flex items-center gap-4">
                 <Button variant="ghost" size="icon" className="lg:hidden h-10 w-10" onClick={() => setActiveRoomId(null)}><ChevronLeft className="w-6 h-6" /></Button>
                 <CardTitle className="text-lg font-black truncate">{activeRoom?.title || 'Active Channel'}</CardTitle>
                 {isClosed && <Badge variant="secondary" className="text-[7px] font-black uppercase bg-destructive/10 text-destructive border-none h-5 px-2">CLOSED</Badge>}
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => setShowContext(!showContext)}><Info className="w-5 h-5" /></Button>
                {activeRoom?.metadata?.responderId === user?.uid && !isClosed && (
                   <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-5 h-5 cursor-pointer opacity-60 hover:opacity-100 transition-opacity" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56 glass-card p-2 rounded-2xl">
                         <DropdownMenuItem onClick={() => setIsTransferDialogOpen(true)} className="rounded-xl font-bold text-xs"><Move className="w-4 h-4 mr-2" /> Transfer Mission</DropdownMenuItem>
                         <DropdownMenuSeparator className="bg-border/30" />
                         <DropdownMenuItem onClick={handleCloseNode} className="rounded-xl font-bold text-xs text-destructive"><Archive className="w-4 h-4 mr-2" /> Close Mission</DropdownMenuItem>
                      </DropdownMenuContent>
                   </DropdownMenu>
                )}
              </div>
            </header>

            {isPendingHandoff && isStaff && !isClosed && (
               <div className="p-6 bg-accent/10 border-b border-accent/20 flex flex-col md:flex-row items-center justify-between gap-6 animate-fade-in-up">
                  <div className="flex items-center gap-4"><Rocket className="w-6 h-6 text-accent" /><div><p className="text-sm font-black uppercase">Mission Pending</p><p className="text-[10px] font-medium opacity-60">Handover assistance requested.</p></div></div>
                  <Button onClick={handleAcceptMissionNode} disabled={isAccepting} className="rounded-xl bg-accent text-white font-black uppercase text-[10px] px-8 h-10 shadow-xl shadow-accent/20">Accept Mission</Button>
               </div>
            )}

            {isTransferPendingForMe && !isClosed && (
               <div className="p-6 bg-primary/10 border-b border-primary/20 flex flex-col md:flex-row items-center justify-between gap-6 animate-fade-in-up">
                  <div className="flex items-center gap-4"><Move className="w-6 h-6 text-primary" /><div><p className="text-sm font-black uppercase">Transfer Requested</p><p className="text-[10px] font-medium opacity-60">Handover from another orchestrator node.</p></div></div>
                  <div className="flex gap-3">
                     <Button variant="ghost" onClick={handleDeclineTransfer} disabled={isProcessing === 'decline_transfer'} className="rounded-xl text-destructive font-black uppercase text-[10px] px-6 h-10">Decline</Button>
                     <Button onClick={handleAcceptTransfer} disabled={isProcessing === 'accept_transfer'} className="rounded-xl bg-primary text-white font-black uppercase text-[10px] px-8 h-10 shadow-xl">Accept Handover</Button>
                  </div>
               </div>
            )}

            <div className="flex-1 flex overflow-hidden">
               <div className="flex-1 flex flex-col min-w-0">
                  <CardContent className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar space-y-6" ref={scrollRef}>
                    {filteredMessages.map((msg) => {
                      const isMe = msg.senderId === user?.uid;
                      const isSystem = msg.type === 'system';
                      if (isSystem) return <div key={msg.id} className="flex justify-center py-4"><Badge variant="outline" className="bg-primary/5 text-primary uppercase font-black text-[9px] border-primary/20 px-4">{msg.content}</Badge></div>;
                      return (
                        <div key={msg.id} className={cn("flex flex-col", isMe ? "items-end" : "items-start")}>
                          <div className={cn("max-w-[85%] md:max-w-[70%] space-y-1.5", isMe ? "items-end" : "items-start")}>
                            {!isMe && <p className="text-[9px] font-black uppercase tracking-widest text-primary ml-1">{msg.senderName}</p>}
                            <div className={cn("text-sm font-medium leading-relaxed shadow-lg p-3 md:p-4", isMe ? "bg-primary text-primary-foreground rounded-[2rem] rounded-tr-none" : "bg-card border border-border/50 rounded-[2rem] rounded-tl-none")}>
                              {msg.type === 'audio' ? <AudioPlayerNode url={msg.fileUrl} isMe={isMe} timestamp={msg.timestamp} /> : msg.content}
                            </div>
                            <span className="text-[8px] font-black uppercase opacity-40 px-1">{msg.timestamp ? format(msg.timestamp.toDate(), 'HH:mm') : 'Sync'}</span>
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>

                  {!isClosed ? (
                    <footer className="p-4 md:p-6 border-t border-border/30 bg-secondary/5">
                      <div className="flex gap-3 md:gap-4 items-end max-w-7xl mx-auto">
                        <div className="flex-1 relative">
                          <Textarea 
                            placeholder={isRecording ? "Recording protocol active..." : "Enter message..."} 
                            className={cn(
                              "min-h-[56px] max-h-[160px] rounded-2xl bg-background border-border/50 transition-all resize-none py-4 px-6 pr-12 focus-visible:ring-primary/20",
                              isRecording && "opacity-50 grayscale select-none"
                            )}
                            value={newMessage} 
                            onChange={e => { setNewMessage(e.target.value); handleTyping(); }} 
                            onKeyDown={e => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                              }
                            }} 
                            disabled={isRecording || isSending} 
                            rows={1}
                          />
                          {isRecording && (
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                              <div className="w-2.5 h-2.5 rounded-full bg-destructive animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                              <span className="text-[10px] font-black text-destructive uppercase tracking-widest">{recordingTime}s</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex gap-2 shrink-0 pb-1">
                          <Button 
                            onClick={handleSend} 
                            disabled={isSending || isRecording || !newMessage.trim()} 
                            className="h-12 w-12 md:h-14 md:w-14 rounded-2xl shadow-xl bg-primary text-white hover:bg-primary/90 hover:scale-105 active:scale-95 transition-all focus:ring-4 focus:ring-primary/20"
                            title="Send Message"
                          >
                            {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <SendHorizontal className="w-6 h-6" />}
                          </Button>

                          <Button 
                            onClick={isRecording ? stopRecording : startRecording} 
                            variant={isRecording ? "destructive" : "outline"} 
                            disabled={isSending}
                            className={cn(
                              "h-12 w-12 md:h-14 md:w-14 rounded-2xl shadow-xl transition-all hover:scale-105 active:scale-95 focus:ring-4",
                              isRecording ? "animate-pulse" : "bg-background border-border/50 hover:bg-primary/5 hover:text-primary focus:ring-primary/10"
                            )}
                            title={isRecording ? "Stop Recording" : "Voice Message"}
                          >
                            {isRecording ? <Square className="w-5 h-5 fill-current" /> : <Mic className="w-6 h-6" />}
                          </Button>
                        </div>
                      </div>
                    </footer>
                  ) : (
                    <footer className="p-8 border-t border-border/10 bg-secondary/10 text-center space-y-2">
                       <div className="flex items-center justify-center gap-3">
                          <Archive className="w-5 h-5 text-muted-foreground opacity-40" />
                          <p className="text-sm font-black uppercase tracking-tight text-muted-foreground">Session Terminus Reached</p>
                       </div>
                       <p className="text-[10px] font-medium text-muted-foreground opacity-60">This discovery mission is clinically closed. Message history is preserved in the registry.</p>
                    </footer>
                  )}
               </div>

               {showContext && isStaff && (
                 <aside className="hidden xl:flex w-80 flex-col bg-secondary/5 border-l border-border/30 p-6 space-y-8">
                    <header className="flex items-center gap-3"><History className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase">Intelligence</h3></header>
                    <div className="p-5 bg-background/5 rounded-2xl border border-border/50 space-y-4">
                       <p className="text-[9px] font-black uppercase opacity-40">Discovery Node</p>
                       <div className="space-y-3">
                          <div className="flex items-center gap-3"><Globe className="w-4 h-4 text-primary" /><span className="text-[11px] font-bold">{activeRoom?.metadata?.context?.country || 'Unknown'}</span></div>
                          <div className="flex items-center gap-3">{activeRoom?.metadata?.context?.deviceCategory === 'MOBILE' ? <Smartphone className="w-4 h-4 text-primary" /> : <Monitor className="w-4 h-4 text-primary" />}<span className="text-[11px] font-bold uppercase">{activeRoom?.metadata?.context?.deviceCategory || 'Registry'}</span></div>
                       </div>
                    </div>
                    {activeRoom?.metadata?.responderId && (
                       <div className="p-5 bg-background/5 rounded-2xl border border-border/50 space-y-4">
                          <p className="text-[9px] font-black uppercase opacity-40">Primary Orchestrator</p>
                          <div className="flex items-center gap-3">
                             <Avatar className="h-8 w-8 rounded-xl border border-border/50">
                                <AvatarImage src={normalizeStorageUrl(staffMembers.find(s => s.uid === activeRoom.metadata.responderId)?.photoURL)} />
                                <AvatarFallback className="text-[8px] font-black bg-primary/10 text-primary">?</AvatarFallback>
                             </Avatar>
                             <p className="text-[11px] font-bold uppercase">{staffMembers.find(s => s.uid === activeRoom.metadata.responderId)?.name || 'Resolving...'}</p>
                          </div>
                       </div>
                    )}
                    <div className="p-5 bg-primary/5 rounded-2xl border border-primary/10 flex gap-4">
                       <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                       <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest">
                          Active Mission context provided by the technical discovery mesh.
                       </p>
                    </div>
                 </aside>
               )}
            </div>
          </>
        )}
      </Card>

      {/* --- NEW CHAT DIALOG --- */}
      <Dialog open={isNewChatDialogOpen} onOpenChange={setIsNewChatDialogOpen}>
        <DialogContent className="glass-card border-none rounded-[2.5rem] p-12 max-w-2xl shadow-3xl">
           <DialogHeader className="text-center space-y-4">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto shadow-inner">
                 <MessageSquare className="w-10 h-10 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black uppercase tracking-tight">Initialize Channel</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center">Establish a new technical communication node.</DialogDescription>
           </DialogHeader>

           <div className="py-8 space-y-8 max-h-[50vh] overflow-y-auto custom-scrollbar pr-4">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-primary ml-1">Channel Identifier (Title)</Label>
                 <Input 
                   placeholder="e.g. Project V8 - Backend Sync" 
                   value={newChatForm.title} 
                   onChange={e => setNewChatForm({...newChatForm, title: e.target.value})}
                   className="h-12 rounded-xl font-bold"
                 />
              </div>

              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-primary ml-1">Communication Type</Label>
                 <Select value={newChatForm.type} onValueChange={(v: any) => setNewChatForm({...newChatForm, type: v})}>
                    <SelectTrigger className="h-12 rounded-xl bg-secondary/10 border-border/50">
                       <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                       <SelectItem value="INTERNAL">Internal Organization</SelectItem>
                       <SelectItem value="DM">Direct Message</SelectItem>
                       <SelectItem value="GLOBAL">Global Mesh</SelectItem>
                    </SelectContent>
                 </Select>
              </div>

              <div className="space-y-4 pt-4 border-t border-border/10">
                 <Label className="text-[10px] font-black uppercase text-primary ml-1">Personnel Mesh (Participants)</Label>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {staffMembers.map(member => {
                       const uid = member.uid || member.id;
                       if (uid === user?.uid) return null;
                       const isSelected = newChatForm.participants.includes(uid);
                       return (
                          <div 
                            key={uid} 
                            onClick={() => toggleParticipantSelection(uid)}
                            className={cn(
                               "p-3 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-3",
                               isSelected ? "bg-primary/10 border-primary" : "bg-secondary/5 border-transparent hover:border-border/30"
                            )}
                          >
                             <Avatar className="h-8 w-8">
                                <AvatarImage src={member.photoURL} />
                                <AvatarFallback className="text-[8px] font-black">{member.name?.charAt(0)}</AvatarFallback>
                             </Avatar>
                             <span className="text-[10px] font-bold uppercase truncate">{member.name}</span>
                             {isSelected && <Check className="w-4 h-4 ml-auto text-primary" />}
                          </div>
                       );
                    })}
                 </div>
              </div>
           </div>

           <DialogFooter className="pt-8 border-t border-border/20 gap-3">
              <Button variant="ghost" onClick={() => setIsNewChatDialogOpen(false)} disabled={isProcessing === 'create_chat'}>Abort</Button>
              <Button 
                onClick={handleCreateNewChat} 
                disabled={isProcessing === 'create_chat' || (newChatForm.type === 'DM' && newChatForm.participants.length !== 1) || (newChatForm.type !== 'DM' && !newChatForm.title)}
                className="flex-1 shadow-3xl h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs tracking-widest"
              >
                 {isProcessing === 'create_chat' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                 Stabilize Channel
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isTransferDialogOpen} onOpenChange={setIsTransferDialogOpen}>
        <DialogContent className="glass-card border-none rounded-[2.5rem] p-12 shadow-3xl">
          <DialogHeader className="text-center space-y-4">
             <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto shadow-inner">
                <Move className="w-8 h-8 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black uppercase tracking-tight">Transfer Mission</DialogTitle>
             <DialogDescription className="text-center font-medium">Reassign this discovery node to a specialized lead.</DialogDescription>
          </DialogHeader>
          <div className="py-8 space-y-8">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-primary ml-1">Select Lead</Label>
                <Select value={transferTarget} onValueChange={setTransferTarget}>
                   <SelectTrigger className="h-12 rounded-xl bg-secondary/10 border-border/50 shadow-inner">
                      <SelectValue placeholder="Select Personnel" />
                   </SelectTrigger>
                   <SelectContent className="rounded-xl">
                      {staffMembers.filter(m => m.uid !== user?.uid).map((m: any) => (<SelectItem key={m.uid || m.id} value={m.uid || m.id}>{m.name}</SelectItem>))}
                   </SelectContent>
                </Select>
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-primary ml-1">Mission Brief (Internal)</Label>
                <Textarea value={transferNote} onChange={e => setTransferNote(e.target.value)} className="min-h-[120px] rounded-2xl bg-secondary/5 border-border/50 font-medium" placeholder="Provide context for the new orchestrator..." />
             </div>
          </div>
          <DialogFooter className="pt-8 border-t border-border/20 gap-3">
             <Button variant="ghost" onClick={() => setIsTransferDialogOpen(false)} className="rounded-xl h-12 px-8">Abort</Button>
             <Button onClick={handleInitializeTransfer} disabled={isTransferring || !transferTarget} className="flex-1 shadow-3xl bg-primary text-white rounded-xl h-14 uppercase font-black text-xs tracking-widest">
                {isTransferring ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                Initialize Transfer
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}