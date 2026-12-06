
'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  MessageSquare as LucideMessageSquare, 
  Search as LucideSearch, 
  Plus as LucidePlus, 
  User as LucideUser, 
  Briefcase as LucideBriefcase, 
  Lock as LucideLock, 
  Loader2 as LucideLoader2, 
  ChevronLeft as LucideChevronLeft, 
  ChevronRight as LucideChevronRight,
  X as LucideX, 
  Reply as LucideReply, 
  File as LucideFileIcon, 
  Download as LucideDownload, 
  SearchCode as LucideSearchCode, 
  ShieldCheck as LucideShieldCheck, 
  Send as LucideSend,
  SendHorizontal as LucideSendHorizontal,
  ChevronDown as LucideChevronDown,
  UserCheck as LucideUserCheck,
  CheckCircle2 as LucideCheckCircle2,
  Rocket as LucideRocket,
  Gavel as LucideGavel,
  Archive as LucideArchive,
  Monitor as LucideMonitor,
  Smartphone as LucideSmartphone,
  Globe as LucideGlobe,
  History as LucideHistory,
  ExternalLink as LucideExternalLink,
  UserPlus as LucideUserPlus,
  MoreVertical as LucideMoreVertical,
  Layers as LucideLayers,
  Terminal as LucideTerminal,
  RefreshCcw as LucideRefreshCcw,
  AlertCircle as LucideAlertCircle,
  Copy as LucideCopy,
  Mic as LucideMic,
  Square as LucideSquare,
  Trash2 as LucideTrash2,
  ClipboardList as LucideClipboardList,
  FileEdit as LucideFileEdit,
  Database as LucideDatabase,
  Check as LucideCheck,
  Zap as LucideZap,
  Play as LucidePlay,
  Pause as LucidePause,
  Volume2 as LucideVolume2,
  Info as LucideInfo,
  Target as LucideTarget,
  Link as LucideLinkIcon,
  ArrowUpRight as LucideArrowUpRight,
  LayoutGrid as LucideLayoutGrid,
  Menu as LucideMenu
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
  initiateChatTransfer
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
            {isPlaying ? <LucidePause className="w-5 h-5 fill-current" /> : <LucidePlay className="w-5 h-5 fill-current ml-0.5" />}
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

const ICON_MAP: Record<string, any> = {
  PROJECT: LucideBriefcase,
  INTERNAL: LucideLock,
  DM: LucideUser,
  LEADERSHIP: LucideRocket,
  GLOBAL: LucideGlobe,
  VISITOR: LucideMessageSquare,
  Zap: LucideZap,
  Target: LucideTarget,
  History: LucideHistory
};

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
    } catch (err) {
      toast({ variant: 'destructive', title: 'Mic Access Refused' });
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
        toast({ title: "Transfer Initialized" });
        setIsTransferDialogOpen(false);
      }
    } finally { setIsTransferring(false); }
  };

  const handleCloseNode = async () => {
    if (!activeRoomId) return;
    setIsClosing(true);
    try {
       const res = await closeMission(activeRoomId, true);
       if (res.success) toast({ title: "Mission Closed" });
    } finally { setIsClosing(false); }
  };

  const activeRoom = rooms.find(r => r.id === activeRoomId);
  const isPendingHandoff = activeRoom?.metadata?.handoffStatus === 'PENDING';
  const isClosed = activeRoom?.metadata?.handoffStatus === 'CLOSED';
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
              <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10" onClick={() => setIsNewChatDialogOpen(true)}><LucidePlus className="w-5 h-5" /></Button>
            </div>
            <div className="relative">
              <LucideSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input placeholder="Query Channels..." className="pl-9 h-10 text-xs rounded-xl" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-2 md:p-3 space-y-1 overflow-y-auto custom-scrollbar">
            {roomsLoading ? (
              <div className="flex justify-center p-12"><LucideLoader2 className="w-6 h-6 animate-spin text-primary" /></div>
            ) : rooms.map((room) => (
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
                    {room.type === 'PROJECT' ? <LucideBriefcase className="w-5 h-5" /> : <LucideZap className="w-5 h-5" />}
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
          <div className="flex-1 flex flex-col items-center justify-center space-y-6 opacity-40 text-center p-8"><LucideMessageSquare className="w-12 h-12 text-primary" /><p className="text-sm font-black uppercase">Select Communication Node</p></div>
        ) : (
          <>
            <header className="p-4 md:p-6 border-b border-border/30 bg-secondary/5 flex flex-row items-center justify-between">
              <div className="flex items-center gap-4">
                 <Button variant="ghost" size="icon" className="lg:hidden h-10 w-10" onClick={() => setActiveRoomId(null)}><LucideChevronLeft className="w-6 h-6" /></Button>
                 <CardTitle className="text-lg font-black truncate">{activeRoom?.title || 'Active Channel'}</CardTitle>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => setShowContext(!showContext)}><LucideInfo className="w-5 h-5" /></Button>
                {activeRoom?.metadata?.responderId === user?.uid && !isClosed && (
                   <DropdownMenu>
                      <DropdownMenuTrigger asChild><LucideMoreVertical className="w-5 h-5 cursor-pointer opacity-60 hover:opacity-100 transition-opacity" /></DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56 glass-card p-2 rounded-2xl">
                         <DropdownMenuItem onClick={() => setIsTransferDialogOpen(true)} className="rounded-xl font-bold text-xs"><LucideChevronRight className="w-4 h-4 mr-2" /> Transfer Mission</DropdownMenuItem>
                         <DropdownMenuItem onClick={handleCloseNode} className="rounded-xl font-bold text-xs text-destructive"><LucideArchive className="w-4 h-4 mr-2" /> Close Mission</DropdownMenuItem>
                      </DropdownMenuContent>
                   </DropdownMenu>
                )}
              </div>
            </header>

            {isPendingHandoff && isStaff && (
               <div className="p-6 bg-accent/10 border-b border-accent/20 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4"><LucideRocket className="w-6 h-6 text-accent" /><div><p className="text-sm font-black uppercase">Mission Pending</p><p className="text-[10px] font-medium opacity-60">Handover assistance requested.</p></div></div>
                  <Button onClick={handleAcceptMissionNode} disabled={isAccepting} className="rounded-xl bg-accent text-white font-black uppercase text-[10px]">Accept Mission</Button>
               </div>
            )}

            <div className="flex-1 flex overflow-hidden">
               <div className="flex-1 flex flex-col min-w-0">
                  <CardContent className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar space-y-6" ref={scrollRef}>
                    {filteredMessages.map((msg) => {
                      const isMe = msg.senderId === user?.uid;
                      const isSystem = msg.type === 'system';
                      if (isSystem) return <div key={msg.id} className="flex justify-center py-4"><Badge variant="outline" className="bg-primary/5 text-primary uppercase font-black text-[9px]">{msg.content}</Badge></div>;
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

                  {!isClosed && (
                    <footer className="p-4 md:p-6 border-t border-border/30 bg-secondary/5">
                      <div className="flex gap-4 items-center">
                        <Input placeholder="Enter message..." className="h-12 md:h-14 rounded-2xl bg-background border-border/50" value={newMessage} onChange={e => { setNewMessage(e.target.value); handleTyping(); }} onKeyDown={e => e.key === 'Enter' && handleSend()} disabled={isRecording} />
                        <Button onClick={handleSend} disabled={isSending || !newMessage.trim()} className="h-12 md:h-14 w-12 md:w-14 rounded-2xl shadow-xl bg-primary text-white"><LucideSendHorizontal className="w-5 h-5" /></Button>
                        <Button onClick={isRecording ? stopRecording : startRecording} variant={isRecording ? "destructive" : "outline"} className="h-12 md:h-14 w-12 md:w-14 rounded-2xl shadow-xl">{isRecording ? <LucideSquare className="w-5 h-5 fill-current" /> : <LucideMic className="w-5 h-5" />}</Button>
                      </div>
                    </footer>
                  )}
               </div>

               {showContext && isStaff && (
                 <aside className="hidden xl:flex w-80 flex-col bg-secondary/5 border-l border-border/30 p-6 space-y-8">
                    <header className="flex items-center gap-3"><LucideHistory className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase">Intelligence</h3></header>
                    <div className="p-5 bg-background/50 rounded-2xl border border-border/50 space-y-4">
                       <p className="text-[9px] font-black uppercase opacity-40">Discovery Node</p>
                       <div className="space-y-3">
                          <div className="flex items-center gap-3"><LucideGlobe className="w-4 h-4 text-primary" /><span className="text-[11px] font-bold">{activeRoom?.metadata?.context?.country || 'Unknown'}</span></div>
                          <div className="flex items-center gap-3">{activeRoom?.metadata?.context?.deviceCategory === 'MOBILE' ? <LucideSmartphone className="w-4 h-4 text-primary" /> : <LucideMonitor className="w-4 h-4 text-primary" />}<span className="text-[11px] font-bold uppercase">{activeRoom?.metadata?.context?.deviceCategory || 'Registry'}</span></div>
                       </div>
                    </div>
                    <div className="p-5 bg-primary/5 rounded-2xl border border-primary/10 flex gap-4">
                       <LucideTarget className="w-5 h-5 text-primary shrink-0 mt-0.5" />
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

      <Dialog open={isTransferDialogOpen} onOpenChange={setIsTransferDialogOpen}>
        <DialogContent className="glass-card border-none rounded-[2.5rem] p-12 shadow-3xl">
          <DialogHeader className="text-center space-y-4">
             <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto shadow-inner">
                <LucideMove className="w-8 h-8 text-primary" />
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
                      {staffMembers.filter(s => s.uid !== user?.uid).map(m => (<SelectItem key={m.uid} value={m.uid}>{m.name}</SelectItem>))}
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
             <Button onClick={handleInitializeTransfer} className="flex-1 shadow-3xl bg-primary text-white rounded-xl h-14 uppercase font-black text-xs tracking-widest">
                {isTransferring ? <LucideLoader2 className="w-4 h-4 animate-spin mr-2" /> : <LucideShieldCheck className="w-4 h-4 mr-2" />}
                Initialize Transfer
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isNewChatDialogOpen} onOpenChange={setIsNewChatDialogOpen}>
         <DialogContent className="glass-card border-none rounded-[2.5rem] p-12 shadow-3xl">
            <DialogHeader className="text-center space-y-4">
               <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto shadow-inner">
                  <LucideMessageSquare className="w-8 h-8 text-primary" />
               </div>
               <DialogTitle className="text-3xl font-black uppercase tracking-tight">New Communication Node</DialogTitle>
            </DialogHeader>
            <div className="py-8 space-y-8">
               <div className="p-12 text-center border-2 border-dashed border-border/30 rounded-[3rem] opacity-40">
                  <LucideLayoutGrid className="w-12 h-12 mx-auto mb-4" />
                  <p className="text-sm font-black uppercase tracking-widest">Select Personnel Mesh</p>
                  <p className="text-[9px] font-medium uppercase mt-2">Identity resolution required</p>
               </div>
            </div>
            <DialogFooter>
               <Button variant="ghost" onClick={() => setIsNewChatDialogOpen(false)} className="w-full h-12 rounded-xl font-black text-[10px] uppercase tracking-widest">Return to Mesh</Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
    </div>
  );
}

// Fixed Lucide Move import as it was causing ReferenceError
function LucideMove(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="5 9 2 12 5 15" />
      <polyline points="9 5 12 2 15 5" />
      <polyline points="15 19 12 22 9 19" />
      <polyline points="19 9 22 12 19 15" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <line x1="12" y1="2" x2="12" y2="22" />
    </svg>
  );
}
