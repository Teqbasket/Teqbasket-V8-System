'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, 
  X, 
  SendHorizontal, 
  Loader2, 
  ChevronRight,
  Zap,
  Briefcase,
  User,
  ShieldCheck,
  Cpu,
  Globe,
  ArrowRight,
  ClipboardList,
  CheckCircle2,
  UserCheck,
  Clock,
  Phone,
  Mail,
  HelpCircle,
  Archive,
  Star,
  LogOut,
  File as FileIcon,
  Mic,
  Square,
  Trash2,
  Download,
  AlertCircle,
  Play,
  Pause,
  Volume2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { initiateVisitorHandoff } from '@/app/actions/handoff-ops';
import { stabilizeNewsletterContact } from '@/app/actions/newsletter';
import { closeMission, initializeChatRoom, sendVisitorMessage, sendMessage } from '@/app/actions/chat-ops';
import { submitPublicReview } from '@/app/actions/review-management';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { db } from '@/core/firebase/client';
import { doc, onSnapshot, collection, query, orderBy, limit, where } from 'firebase/firestore';
import { useDocMesh } from '@/hooks/use-db-client';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { useToast } from '@/hooks/use-toast';
import { useAudio } from '@/hooks/use-audio';

/**
 * APN Visitor Chat Widget - STABILIZED v8.9
 * 
 * Orchestrates technical discovery with clinical Firestore synchronization.
 * FIXED: Resolved JSX nesting error in feedback form and recalibrated Audio UI.
 */

interface Message {
  id?: string;
  role: 'user' | 'model';
  content: string;
  type?: 'text' | 'audio' | 'system';
  fileUrl?: string;
  timestamp?: any;
}

const BOOKING_STORAGE_KEY = 'apn_booking_draft';
const SESSION_ID_KEY = 'apn_visitor_session_id';
const ROOM_ID_KEY = 'apn_visitor_active_room_id';

/**
 * APN Audio Player Node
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

export function VisitorChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: "Greetings. I am the APN Assistant. How can I help orchestrate your success today?", type: 'text' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const [handoffMode, setHandoffMode] = useState(false);
  const [handoffSummary, setHandoffSummary] = useState('');
  const [isHandoffActive, setIsHandoffActive] = useState(false);
  const [isWaitingForHuman, setIsWaitingForHuman] = useState(false);
  const [isFollowUpMode, setIsFollowUpMode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [responderId, setResponderId] = useState<string | null>(null);
  const [messagesError, setMessagesError] = useState<any>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const [showNewsletterInvite, setShowNewsletterInvite] = useState(false);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');
  
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isNewsletterProcessing, setIsNewsletterProcessing] = useState(false);
  const [newsletterStatus, setNewsletterStatus] = useState<'IDLE' | 'SUCCESS' | 'PENDING_CONFIRMATION'>('IDLE');
  
  const [bookingDraft, setBookingDraft] = useState<any>(null);
  const [sessionId, setSessionId] = useState('');

  const scrollRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { toast } = useToast();
  const { triggerSound } = useAudio();

  const { data: agentProfile } = useDocMesh<any>('staff_members', responderId || '');

  useEffect(() => {
    let sid = localStorage.getItem(SESSION_ID_KEY);
    if (!sid) {
      sid = Math.random().toString(36).substring(2, 15);
      localStorage.setItem(SESSION_ID_KEY, sid);
    }
    setSessionId(sid);

    const rid = localStorage.getItem(ROOM_ID_KEY);
    if (rid) setActiveRoomId(rid);
  }, []);

  useEffect(() => {
    if (!activeRoomId || !db) return;

    let isMounted = true;
    setMessagesError(null);

    const unsubRoom = onSnapshot(doc(db, 'chatRooms', activeRoomId), (snap) => {
      if (!isMounted || !snap.exists()) return;
      const data = snap.data();
      const status = data.metadata?.handoffStatus;
      const respId = data.metadata?.responderId;
      
      if (respId) setResponderId(respId);
      if (status === 'ACCEPTED') {
        setIsHandoffActive(true);
        setIsWaitingForHuman(false);
      }
      if (status === 'CLOSED') {
        setIsHandoffActive(false);
        setIsWaitingForHuman(false);
        if (!data.metadata?.visitorEmail && !feedbackSubmitted) setShowFeedbackForm(true);
        else if (newsletterStatus === 'IDLE') setShowNewsletterInvite(true);
      }
      if (status === 'PENDING' && data.metadata?.requestedAt) {
        const start = data.metadata.requestedAt.toDate().getTime();
        const elapsed = Math.floor((Date.now() - start) / 1000);
        const remaining = Math.max(0, 120 - elapsed);
        setTimeLeft(remaining);
      }
      if (data.metadata?.bookingDraft) setBookingDraft(data.metadata.bookingDraft);
      if (data.metadata?.handoffSummary) setHandoffSummary(data.metadata.handoffSummary);
    }, (err) => {
      console.warn('[VISITOR CHAT] Room listener error:', err.message);
    });

    const q = query(
      collection(db, 'chatRooms', activeRoomId, 'messages'),
      where('isDeleted', '==', false),
      orderBy('timestamp', 'desc'),
      limit(100)
    );

    const unsubMessages = onSnapshot(q, (snap) => {
      if (!isMounted) return;
      const remoteMsgs = snap.docs.map(doc => {
        const d = doc.data();
        return {
          id: doc.id,
          role: d.senderId === 'visitor' ? 'user' : 'model',
          content: d.content,
          type: d.type || 'text',
          fileUrl: d.fileUrl,
          timestamp: d.timestamp
        } as Message;
      }).reverse();

      if (remoteMsgs.length > 0) {
        setMessages(remoteMsgs);
      }
      setMessagesError(null);
    }, (err) => {
      console.error('[VISITOR CHAT] Ingestion error:', err.message);
      if (isMounted) setMessagesError(err);
    });

    return () => {
      isMounted = false;
      unsubRoom();
      unsubMessages();
    };
  }, [activeRoomId, newsletterStatus, feedbackSubmitted]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isWaitingForHuman && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft <= 0 && isWaitingForHuman) {
      setIsWaitingForHuman(false);
      setIsFollowUpMode(true);
    }
    return () => clearInterval(timer);
  }, [isWaitingForHuman, timeLeft]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isLoading, handoffMode, isWaitingForHuman, isFollowUpMode, isHandoffActive, showNewsletterInvite, showFeedbackForm]);

  const handleAction = (label: string, value: string) => {
    setInput(value);
    setTimeout(() => {
      const form = document.getElementById('visitor-chat-form');
      if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    }, 10);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const content = input.trim();
    setInput('');
    setIsLoading(true);

    try {
      let roomId = activeRoomId;
      if (!roomId) {
        const roomResult = await initializeChatRoom({
          type: 'VISITOR',
          participants: [],
          visitorSessionId: sessionId
        });
        if (roomResult.success && roomResult.roomId) {
          roomId = roomResult.roomId;
          setActiveRoomId(roomId);
          localStorage.setItem(ROOM_ID_KEY, roomId);
        } else {
          throw new Error("Registry Handshake Failure");
        }
      }

      await sendVisitorMessage({
        roomId: roomId!,
        sessionId,
        content,
        history: messages.map(m => ({ role: m.role, content: m.content }))
      });
      triggerSound('SENT');

    } catch (e: any) {
      toast({ variant: 'destructive', title: "Mesh Anomaly", description: e.message });
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast({ 
          variant: 'destructive', 
          title: 'Handshake Error', 
          description: 'Your browser or connection does not support audio mesh protocols.' 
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
      toast({ variant: 'destructive', title: 'Handshake Failed', description: 'Microphone access restricted.' });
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
    if (!activeRoomId) return;
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', new File([blob], `voice_${Date.now()}.webm`, { type: 'audio/webm' }));
      
      const uploadRes = await propagateMediaToRemote(formData, 'MEDIA');
      if (uploadRes.success && uploadRes.url) {
        await sendMessage(activeRoomId, {
          senderName: 'Visitor',
          content: 'Voice Message',
          type: 'audio',
          fileUrl: uploadRes.url
        });
        triggerSound('SENT');
      }
    } catch (e) {
      toast({ variant: 'destructive', title: 'Voice Propagation Failed' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndMission = async () => {
    if (!activeRoomId || !confirm('End current technical discovery session?')) return;
    setIsLoading(true);
    try {
      await closeMission(activeRoomId, true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmHandoff = async () => {
    setIsLoading(true);
    try {
      const result = await initiateVisitorHandoff({
        sessionId,
        visitorName: bookingDraft?.name || 'Public Visitor',
        visitorEmail: bookingDraft?.email,
        visitorPhone: bookingDraft?.phone,
        preferredContactMethod: bookingDraft?.preferredContactMethod,
        summary: handoffSummary
      });

      if (result.success && result.roomId) {
        setIsWaitingForHuman(true);
        setHandoffMode(false);
      }
    } finally {
      setIsLoading(false);
    }
  }

  const handleFeedbackSubmit = async () => {
    if (feedbackRating === 0 || !activeRoomId) return;
    setIsLoading(true);
    try {
       await submitPublicReview(`chat-${activeRoomId}`, {
          rating: feedbackRating,
          content: feedbackText,
          displayName: bookingDraft?.name || 'Visitor',
          consentToPublish: false
       });
       setFeedbackSubmitted(true);
       setShowFeedbackForm(false);
       setShowNewsletterInvite(true);
       toast({ title: 'Reputation Node Recorded' });
    } catch (e) {
       toast({ variant: 'destructive', title: 'Sync Failure' });
    } finally {
       setIsLoading(false);
    }
  };

  const handleNewsletterSignup = async () => {
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      toast({ variant: 'destructive', title: 'Invalid Email Node' });
      return;
    }

    setIsNewsletterProcessing(true);
    try {
      const result = await stabilizeNewsletterContact('visitor-hub', {
        email: newsletterEmail,
        name: bookingDraft?.name || 'Valued Partner',
        segment: 'SUBSCRIBER',
        source: 'chat_handoff_terminus'
      });

      if (result.success) {
        setNewsletterStatus('SUCCESS');
        toast({ title: 'Subscription Stabilized' });
      } else {
        toast({ variant: 'destructive', title: 'Registry Error', description: result.error });
      }
    } finally {
      setIsNewsletterProcessing(false);
    }
  };

  const handleFinalizeBooking = () => {
    if (!bookingDraft) return;
    const draftPayload = { ...bookingDraft, timeline: bookingDraft.timeline || 'normal', brandingStatus: 'ready' };
    localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(draftPayload));
    router.push('/bookings/new');
    setIsOpen(false);
  };

  const QUICK_ACTIONS = [
    { label: 'Explore Services', icon: Zap, value: 'Tell me about your services' },
    { label: 'Start Project', icon: Briefcase, value: 'I want to start a new project' },
    { label: 'Talk to a Person', icon: User, value: 'I need to speak with a human' },
  ];

  return (
    <div className="fixed bottom-6 right-6 z-[200] flex flex-col items-end gap-4 pointer-events-none">
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20, transformOrigin: 'bottom right' }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="w-[90vw] sm:w-[420px] h-[600px] max-h-[85vh] flex flex-col pointer-events-auto overflow-hidden rounded-[2.5rem] border border-white/20 bg-background/90 backdrop-blur-3xl shadow-[0_40px_100px_-20px_rgba(0,0,0,0.4)] dark:border-white/10"
          >
            <header className="p-6 bg-primary text-primary-foreground flex items-center justify-between shrink-0 relative overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
               <div className="flex items-center gap-4 relative z-10">
                  {isHandoffActive && agentProfile ? (
                     <div className="flex items-center gap-3 animate-fade-in-up">
                        <Avatar className="h-10 w-10 border-2 border-white/20 rounded-xl shadow-xl overflow-hidden shrink-0">
                           <AvatarImage src={normalizeStorageUrl(agentProfile.photoURL)} className="object-cover" />
                           <AvatarFallback className="text-xs font-black bg-white/20 text-white">{agentProfile.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                           <h3 className="font-black text-[11px] uppercase tracking-widest leading-none truncate">{agentProfile.name}</h3>
                           <p className="text-[7px] font-bold opacity-60 uppercase tracking-[0.2em] mt-1">{agentProfile.designation}</p>
                        </div>
                     </div>
                  ) : (
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center border border-white/10 shadow-xl"><Cpu className="w-6 h-6 text-white" /></div>
                       <div>
                          <h3 className="font-black text-[11px] uppercase tracking-[0.3em] leading-none">APN Assistant</h3>
                          <div className="flex items-center gap-1.5 mt-1.5">
                             <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", isHandoffActive ? "bg-green-500" : "bg-orange-500")} />
                             <span className="text-[7px] font-black uppercase tracking-widest opacity-60">
                                {isHandoffActive ? 'Orchestrator Connected' : isWaitingForHuman ? 'Connecting...' : 'Registry Live'}
                             </span>
                          </div>
                       </div>
                    </div>
                  )}
               </div>
               <div className="flex items-center gap-2">
                  {isHandoffActive && (
                    <Button variant="ghost" size="icon" onClick={handleEndMission} className="text-white hover:bg-destructive/20 hover:text-destructive-foreground rounded-xl h-10 w-10 transition-colors" title="End Mission">
                       <LogOut className="w-5 h-5" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="text-white hover:bg-white/10 rounded-xl h-10 w-10">
                     <X className="w-6 h-6" />
                  </Button>
               </div>
            </header>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar" ref={scrollRef}>
               {messagesError ? (
                 <div className="py-12 text-center space-y-6 animate-fade-in-up">
                    <AlertCircle className="w-10 h-10 text-destructive mx-auto" />
                    <p className="text-[10px] font-black uppercase text-destructive tracking-widest">Registry Sync Interrupted</p>
                 </div>
               ) : (
                 messages.map((msg, idx) => (
                   <motion.div 
                      key={msg.id || idx}
                      initial={{ opacity: 0, x: msg.role === 'user' ? 10 : -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={cn("flex flex-col gap-1.5", msg.role === 'user' ? "items-end" : "items-start")}
                   >
                      {msg.type === 'audio' ? (
                        <AudioPlayerNode url={msg.fileUrl!} isMe={msg.role === 'user'} timestamp={msg.timestamp} />
                      ) : (
                        <div className={cn(
                          "p-4 rounded-2xl text-sm font-medium leading-relaxed max-w-[85%] shadow-sm",
                          msg.role === 'user' ? "bg-primary text-primary-foreground rounded-[2rem] rounded-tr-none" : "bg-secondary/50 border border-border/50 text-foreground rounded-[2rem] rounded-tl-none"
                        )}>
                           {msg.content}
                        </div>
                      )}
                      {msg.type !== 'audio' && (
                        <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground opacity-40 px-2">
                           {msg.timestamp ? format(msg.timestamp.toDate(), 'HH:mm') : 'Sync'}
                        </span>
                      )}
                   </motion.div>
                 ))
               )}

               {handoffMode && (
                 <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 space-y-4">
                       <div className="flex items-center gap-3"><ClipboardList className="w-5 h-5 text-primary" /><p className="text-[10px] font-black uppercase tracking-widest text-primary">Technical Handoff Brief</p></div>
                       <Textarea value={handoffSummary} onChange={e => setHandoffSummary(e.target.value)} className="min-h-[120px] bg-background/50 border-primary/10 text-xs font-medium leading-relaxed resize-none rounded-2xl" />
                       <div className="flex gap-2">
                          <Button variant="ghost" onClick={() => setHandoffMode(false)} className="flex-1 h-10 text-[9px] font-black uppercase tracking-widest gap-2">Abort</Button>
                          <Button onClick={handleConfirmHandoff} disabled={isLoading} className="flex-2 h-10 bg-primary text-white font-black uppercase text-[9px] tracking-widest gap-2 shadow-lg">
                             {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserCheck className="w-3.5 h-3.5" />} Confirm Handoff
                          </Button>
                       </div>
                    </div>
                 </motion.div>
               )}

               {isWaitingForHuman && (
                  <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex flex-col items-center gap-6 animate-fade-in-up">
                     <div className="relative">
                        <Loader2 className="w-12 h-12 text-primary animate-spin" />
                        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black">{timeLeft}</span>
                     </div>
                     <div className="text-center space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-primary">Synchronizing with Team</p>
                        <p className="text-[9px] font-medium text-muted-foreground uppercase leading-relaxed">A technical orchestrator is resolving your mission.</p>
                     </div>
                  </div>
               )}

               {isFollowUpMode && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
                     <div className="p-6 bg-orange-500/5 rounded-[2.5rem] border border-orange-500/20 space-y-6">
                        <div className="flex items-center gap-3"><Clock className="w-5 h-5 text-orange-600" /><p className="text-[10px] font-black uppercase tracking-widest text-orange-800">Connection Terminus Reached</p></div>
                        <p className="text-xs font-medium text-muted-foreground leading-relaxed">Our team is busy. Your request is marked for <span className="font-bold text-orange-700 underline">FOLLOW-UP</span>.</p>
                        <Button onClick={handleFinalizeBooking} className="w-full h-11 bg-orange-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest gap-2">Finalize Draft <ArrowRight className="w-3.5 h-3.5" /></Button>
                     </div>
                  </motion.div>
               )}

               {showFeedbackForm && (
                 <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <Card className="border-none bg-accent/5 border-2 border-accent/20 rounded-[2rem] p-8 space-y-6">
                       <h4 className="text-lg font-black uppercase text-center">Mission Experience</h4>
                       <div className="flex items-center justify-center gap-4">
                          {[1,2,3,4,5].map(star => (
                            <button key={star} onClick={() => setFeedbackRating(star)} className="focus:outline-none transition-transform active:scale-90">
                               <Star className={cn("w-8 h-8 transition-all", feedbackRating >= star ? "fill-accent text-accent" : "text-muted-foreground opacity-20")} />
                            </button>
                          ))}
                       </div>
                       <Textarea placeholder="Technical comments..." value={feedbackText} onChange={e => setFeedbackText(e.target.value)} className="min-h-[120px] text-xs rounded-2xl bg-background/50" />
                       <div className="flex gap-3">
                          <Button variant="ghost" onClick={() => { setShowFeedbackForm(false); setShowNewsletterInvite(true); }} className="flex-1 h-11 text-[10px] font-black uppercase">Skip</Button>
                          <Button onClick={handleFeedbackSubmit} disabled={isLoading || feedbackRating === 0} className="flex-2 h-11 bg-accent text-accent-foreground font-black uppercase text-[10px] shadow-lg">Stabilize Feedback</Button>
                       </div>
                    </Card>
                 </motion.div>
               )}

               {showNewsletterInvite && (
                 <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <Card className="border-none bg-primary/5 border-2 border-primary/20 rounded-[2rem] p-8 space-y-6 overflow-hidden relative group">
                       <h4 className="text-lg font-black uppercase tracking-tight">Stay Synchronized</h4>
                       <p className="text-xs font-medium text-muted-foreground leading-relaxed">Join our mesh for technical insights and ecosystem updates.</p>
                       {newsletterStatus === 'SUCCESS' ? (
                         <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center gap-3 animate-fade-in-up">
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-green-700">Identity node stabilized.</p>
                         </div>
                       ) : (
                         <div className="space-y-4">
                            <Input placeholder="name@entity.com" className="h-10 text-xs rounded-xl bg-background" value={newsletterEmail} onChange={e => setNewsletterEmail(e.target.value)} />
                            <div className="flex gap-2">
                               <Button variant="ghost" onClick={() => setShowNewsletterInvite(false)} className="flex-1 h-10 text-[9px] font-black uppercase">Skip</Button>
                               <Button onClick={handleNewsletterSignup} disabled={isNewsletterProcessing || !newsletterEmail} className="flex-2 h-10 bg-primary text-white font-black uppercase text-[9px] shadow-xl">Join Mission</Button>
                            </div>
                         </div>
                       )}
                    </Card>
                 </motion.div>
               )}

               {isLoading && !handoffMode && (
                 <div className="flex items-center gap-2 text-[8px] font-black uppercase tracking-widest text-primary animate-pulse ml-2"><Loader2 className="w-3 h-3 animate-spin" /> Syncing Node...</div>
               )}

               {!isLoading && !handoffMode && !isHandoffActive && !isWaitingForHuman && !isFollowUpMode && !showNewsletterInvite && !showFeedbackForm && (
                 <div className="pt-4 grid grid-cols-1 gap-2 animate-fade-in-up">
                    {QUICK_ACTIONS.map(action => (
                      <button key={action.label} onClick={() => handleAction(action.label, action.value)} className="flex items-center justify-between p-3 bg-primary/5 hover:bg-primary/10 border border-primary/10 rounded-xl transition-all group text-left">
                         <div className="flex items-center gap-3"><div className="p-1.5 rounded-lg bg-background border border-primary/20"><action.icon className="w-3.5 h-3.5 text-primary" /></div><span className="text-[10px] font-black uppercase tracking-widest text-foreground/80">{action.label}</span></div>
                         <ChevronRight className="w-3.5 h-3.5 text-primary opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                      </button>
                    ))}
                 </div>
               )}
            </div>

            <footer className="p-4 border-t border-border/20 bg-secondary/10 shrink-0">
               {!showNewsletterInvite && !showFeedbackForm ? (
                 <div className="space-y-4">
                   <form id="visitor-chat-form" onSubmit={handleSubmit} className="relative flex gap-2">
                      <div className="flex-1 relative">
                        <Input 
                          placeholder={isHandoffActive ? "Reply to team..." : isRecording ? "Recording Mesh..." : "Type a message..."} 
                          value={input} 
                          onChange={e => setInput(e.target.value)} 
                          className={cn("h-12 pr-12 rounded-xl bg-background border-border/50 font-bold text-xs", isRecording && "border-destructive ring-1 ring-destructive")} 
                          disabled={isLoading || isRecording} 
                        />
                        <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
                          <Button type="submit" size="icon" className="h-10 w-10 rounded-lg shadow-lg" disabled={isLoading || !input.trim() || isRecording}><SendHorizontal className="w-4 h-4" /></Button>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        {isRecording ? (
                          <div className="flex gap-2 animate-fade-in-up">
                            <Button onClick={stopRecording} variant="destructive" size="icon" className="h-12 w-12 rounded-xl shadow-xl"><Square className="w-5 h-5 fill-current" /></Button>
                            <Button onClick={cancelRecording} variant="outline" size="icon" className="h-12 w-12 rounded-xl border-destructive/20 text-destructive"><X className="w-5 h-5" /></Button>
                          </div>
                        ) : (
                          <Button type="button" onClick={startRecording} disabled={isLoading} variant="outline" size="icon" className="h-12 w-12 rounded-xl border-primary/20 text-primary bg-primary/5 hover:bg-primary hover:text-white transition-all">
                             <Mic className="w-5 h-5" />
                          </Button>
                        )}
                      </div>
                   </form>
                   <div className="flex items-center justify-center gap-2 opacity-30 select-none">
                      <ShieldCheck className="w-3 h-3 text-primary" />
                      <span className="text-[7px] font-black uppercase tracking-[0.4em]">APN-VISITOR-MESH-STABILIZED</span>
                   </div>
                 </div>
               ) : (
                 <div className="py-2 text-center">
                    <p className="text-[8px] font-black uppercase tracking-widest opacity-40">Awaiting Preference Calibration</p>
                 </div>
               )}
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 rounded-[2rem] bg-primary text-primary-foreground flex items-center justify-center shadow-[0_20px_50px_rgba(var(--primary),0.4)] border-2 border-white/20 pointer-events-auto relative group overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent pointer-events-none" />
        {isOpen ? <X className="w-8 h-8 relative z-10" /> : (
          <div className="relative z-10">
            <MessageSquare className="w-8 h-8 group-hover:scale-110 transition-transform duration-500" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-apn-lime rounded-full border-2 border-primary animate-pulse" />
          </div>
        )}
      </motion.button>
    </div>
  );
}
