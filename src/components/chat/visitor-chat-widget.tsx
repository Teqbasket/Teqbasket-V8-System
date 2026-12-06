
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
  Undo2,
  UserCheck,
  Clock,
  Phone,
  Mail,
  HelpCircle,
  Archive,
  Star,
  BellRing,
  LogOut,
  File as FileIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { initiateVisitorHandoff } from '@/app/actions/handoff-ops';
import { stabilizeNewsletterContact } from '@/app/actions/newsletter';
import { closeMission } from '@/app/actions/chat-ops';
import { submitPublicReview } from '@/app/actions/review-management';
import { db } from '@/core/firebase/client';
import { doc, onSnapshot } from 'firebase/firestore';
import { useDocMesh } from '@/hooks/use-db-client';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { useToast } from '@/hooks/use-toast';

/**
 * APN Visitor Chat Widget - STABILIZED v7.5
 * 
 * Orchestrates technical discovery with clinical error handling.
 * HARDENED: Definitively resolves "Unexpected token '<'" by verifying Content-Type.
 */

interface Message {
  role: 'user' | 'model';
  content: string;
}

const BOOKING_STORAGE_KEY = 'apn_booking_draft';
const SESSION_ID_KEY = 'apn_visitor_session_id';

export function VisitorChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: "Greetings. I am the APN Assistant. How can I help orchestrate your success today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Intelligence nodes
  const [handoffMode, setHandoffMode] = useState(false);
  const [handoffSummary, setHandoffSummary] = useState('');
  const [isHandoffActive, setIsHandoffActive] = useState(false);
  const [isWaitingForHuman, setIsWaitingForHuman] = useState(false);
  const [isFollowUpMode, setIsFollowUpMode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [responderId, setResponderId] = useState<string | null>(null);
  
  // Terminal protocols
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

  const { data: agentProfile } = useDocMesh<any>('staff_members', responderId || '');

  useEffect(() => {
    let sid = localStorage.getItem(SESSION_ID_KEY);
    if (!sid) {
      sid = Math.random().toString(36).substring(2, 15);
      localStorage.setItem(SESSION_ID_KEY, sid);
    }
    setSessionId(sid);
  }, []);

  useEffect(() => {
    if (!activeRoomId || !db) return;

    const unsub = onSnapshot(doc(db, 'chatRooms', activeRoomId), (snap) => {
      if (snap.exists()) {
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
          
          if (!data.metadata?.visitorEmail && !feedbackSubmitted) {
             setShowFeedbackForm(true);
          } else if (newsletterStatus === 'IDLE') {
             setShowNewsletterInvite(true);
          }
        }

        if (status === 'PENDING' && data.metadata?.requestedAt) {
          const start = data.metadata.requestedAt.toDate().getTime();
          const elapsed = Math.floor((Date.now() - start) / 1000);
          const remaining = Math.max(0, 120 - elapsed);
          setTimeLeft(remaining);
          
          if (remaining <= 0) {
            setIsWaitingForHuman(false);
            setIsFollowUpMode(true);
          }
        }
      }
    });

    return () => unsub();
  }, [activeRoomId, newsletterStatus, feedbackSubmitted]);

  useEffect(() => {
    if (bookingDraft?.email && !newsletterEmail) {
      setNewsletterEmail(bookingDraft.email);
    }
  }, [bookingDraft, newsletterEmail]);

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
  }, [messages, isLoading, handoffMode, bookingDraft, isWaitingForHuman, isFollowUpMode, isHandoffActive, showNewsletterInvite, showFeedbackForm]);

  const handleAction = (label: string, value: string) => {
    const userMsg: Message = { role: 'user', content: label };
    setMessages(prev => [...prev, userMsg]);
    processQuery(value, [...messages, userMsg]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    
    if (isHandoffActive || isWaitingForHuman) return;

    processQuery(userMsg.content, [...messages, userMsg]);
  };

  const processQuery = async (userInput: string, history: Message[]) => {
    setIsLoading(true);
    setBookingDraft(null);
    try {
      const res = await fetch('/api/chat/visitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          history: history.map(m => ({ role: m.role === 'model' ? 'model' : 'user', content: m.content })), 
          userInput 
        }),
      });

      // --- SECURE RESPONSE VERIFICATION ---
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const data = await res.json();
        
        if (!res.ok) {
          throw new Error(data.response || 'Mesh synchronization failure.');
        }

        if (data.suggestedAction === 'TALK' && data.handoffSummary) {
          setHandoffSummary(data.handoffSummary);
          setHandoffMode(true);
        }

        if (data.bookingDraft) {
          setBookingDraft(data.bookingDraft);
        }
        
        setMessages(prev => [...prev, { role: 'model', content: data.response }]);
      } else {
        // Server returned HTML (e.g. 500 error page or timeout)
        throw new Error("Ecosystem communication interrupted. Please retry the mission.");
      }
    } catch (e: any) {
      console.error('[CHAT WIDGET] Mission Error:', e.message);
      setMessages(prev => [...prev, { 
        role: 'model', 
        content: e.message || "A technical anomaly has interrupted the discovery mesh." 
      }]);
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
        setActiveRoomId(result.roomId);
        setIsWaitingForHuman(true);
        setHandoffMode(false);
        setMessages(prev => [...prev, { 
          role: 'model', 
          content: "Technical brief stabilized. Connecting to an available technical orchestrator..." 
        }]);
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
        toast({ title: 'Subscription Stabilized', description: 'Your identity is now part of our intelligence mesh.' });
      } else {
        toast({ variant: 'destructive', title: 'Registry Error', description: result.error });
      }
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Connection Anomaly' });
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
                           <AvatarFallback className="text-xs font-black bg-white/20 text-white">
                              {agentProfile.name?.charAt(0)}
                           </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                           <h3 className="font-black text-[11px] uppercase tracking-widest leading-none truncate">{agentProfile.name}</h3>
                           <p className="text-[7px] font-bold opacity-60 uppercase tracking-[0.2em] mt-1">{agentProfile.designation}</p>
                        </div>
                     </div>
                  ) : (
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center border border-white/10 shadow-xl">
                          <Cpu className="w-6 h-6 text-white" />
                       </div>
                       <div>
                          <h3 className="font-black text-[11px] uppercase tracking-[0.3em] leading-none">APN Assistant</h3>
                          <div className="flex items-center gap-1.5 mt-1.5">
                             <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", isHandoffActive ? "bg-green-500" : "bg-orange-500")} />
                             <span className="text-[7px] font-black uppercase tracking-widest opacity-60">
                                {isHandoffActive ? 'Orchestrator Connected' : isWaitingForHuman ? 'Connecting...' : 'Identity Synced'}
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
               {messages.map((msg, idx) => (
                 <motion.div 
                    key={idx}
                    initial={{ opacity: 0, x: msg.role === 'user' ? 10 : -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={cn("flex flex-col gap-1.5", msg.role === 'user' ? "items-end" : "items-start")}
                 >
                    <div className={cn(
                      "p-4 rounded-2xl text-sm font-medium leading-relaxed max-w-[85%] shadow-sm",
                      msg.role === 'user' ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-secondary/50 border border-border/50 text-foreground rounded-tl-none"
                    )}>
                       {msg.content}
                    </div>
                 </motion.div>
               ))}

               {handoffMode && (
                 <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 space-y-4">
                       <div className="flex items-center gap-3"><ClipboardList className="w-5 h-5 text-primary" /><p className="text-[10px] font-black uppercase tracking-widest text-primary">Technical Handoff Brief</p></div>
                       <Textarea value={handoffSummary} onChange={e => setHandoffSummary(e.target.value)} className="min-h-[120px] bg-background/50 border-primary/10 text-xs font-medium leading-relaxed resize-none rounded-2xl" />
                       <div className="flex gap-2">
                          <Button variant="ghost" onClick={() => setHandoffMode(false)} className="flex-1 h-10 text-[9px] font-black uppercase tracking-widest gap-2"><Undo2 className="w-3.5 h-3.5" /> Abort</Button>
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
                        <p className="text-[9px] font-medium text-muted-foreground uppercase leading-relaxed">Please remain active. A technical orchestrator is resolving your mission.</p>
                     </div>
                  </div>
               )}

               {isFollowUpMode && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
                     <div className="p-6 bg-orange-500/5 rounded-[2.5rem] border border-orange-500/20 space-y-6">
                        <div className="flex items-center gap-3">
                           <Clock className="w-5 h-5 text-orange-600" />
                           <p className="text-[10px] font-black uppercase tracking-widest text-orange-800">Connection Terminus Reached</p>
                        </div>
                        <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                           Our team is currently managing high mission density. Your request has been marked for <span className="font-bold text-orange-700 underline">IMMEDIATE FOLLOW-UP</span>.
                        </p>
                        
                        {bookingDraft?.preferredContactMethod ? (
                          <div className="p-4 bg-background/80 rounded-2xl border border-orange-500/20 flex items-center gap-3">
                             <CheckCircle2 className="w-4 h-4 text-green-600" />
                             <p className="text-[9px] font-black uppercase tracking-widest">Awaiting Contact via {bookingDraft.preferredContactMethod}</p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                             <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Establish Contact Node:</p>
                             <div className="flex gap-2">
                                <Button size="sm" variant="outline" onClick={() => handleAction('Contact me via Email', 'Follow up with me via email')} className="flex-1 rounded-xl h-9 text-[8px] font-black gap-2"><Mail className="w-3 h-3" /> EMAIL</Button>
                                <Button size="sm" variant="outline" onClick={() => handleAction('Contact me via Phone', 'Follow up with me via phone')} className="flex-1 rounded-xl h-9 text-[8px] font-black gap-2"><Phone className="w-3 h-3" /> PHONE</Button>
                             </div>
                          </div>
                        )}
                        <Button onClick={handleFinalizeBooking} className="w-full h-11 bg-orange-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest gap-2 shadow-xl">Finalize Booking Hub Draft <ArrowRight className="w-3.5 h-3.5" /></Button>
                     </div>
                  </motion.div>
               )}

               {showFeedbackForm && (
                 <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <Card className="border-none bg-accent/5 border-2 border-accent/20 rounded-[2rem] p-8 space-y-6">
                       <div className="text-center space-y-2">
                          <h4 className="text-lg font-black uppercase tracking-tight">Mission Experience</h4>
                          <p className="text-[10px] font-medium text-muted-foreground uppercase">Please record your clinical sentiment.</p>
                       </div>
                       
                       <div className="flex items-center justify-center gap-4">
                          {[1,2,3,4,5].map(star => (
                            <button key={star} onClick={() => setFeedbackRating(star)} className="focus:outline-none transition-transform active:scale-90">
                               <Star className={cn("w-8 h-8 transition-all", feedbackRating >= star ? "fill-accent text-accent" : "text-muted-foreground opacity-20")} />
                            </button>
                          ))}
                       </div>

                       <Textarea 
                        placeholder="Technical comments..." 
                        value={feedbackText}
                        onChange={e => setFeedbackText(e.target.value)}
                        className="min-h-[120px] text-xs rounded-2xl bg-background/50" 
                       />

                       <div className="flex gap-3">
                          <Button variant="ghost" onClick={() => { setShowFeedbackForm(false); setShowNewsletterInvite(true); }} className="flex-1 h-11 text-[10px] font-black uppercase tracking-widest">Skip</Button>
                          <Button onClick={handleFeedbackSubmit} disabled={isLoading || feedbackRating === 0} className="flex-2 h-11 bg-accent text-accent-foreground font-black uppercase text-[10px] tracking-widest shadow-lg">Stabilize Feedback</Button>
                       </div>
                    </Card>
                 </motion.div>
               )}

               {showNewsletterInvite && (
                 <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <Card className="border-none bg-primary/5 border-2 border-primary/20 rounded-[2rem] p-8 space-y-6 overflow-hidden relative group">
                       <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:rotate-12 transition-all">
                          <BellRing className="w-20 h-20" />
                       </div>
                       <div className="space-y-2">
                          <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                                <Mail className="w-4 h-4 text-primary" />
                             </div>
                             <h4 className="text-lg font-black uppercase tracking-tight">Stay Synchronized</h4>
                          </div>
                          <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                             Join our intelligence mesh for technical insights, project ecosystem updates, and strategic discovery reports.
                          </p>
                       </div>

                       {newsletterStatus === 'SUCCESS' ? (
                         <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center gap-3 animate-fade-in-up">
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-green-700">Identity node stabilized. Welcome.</p>
                         </div>
                       ) : (
                         <div className="space-y-4">
                            <div className="space-y-1">
                               <Label className="text-[8px] font-black uppercase tracking-widest opacity-40 ml-1">Email Destination</Label>
                               <Input 
                                 placeholder="name@entity.com" 
                                 className="h-10 text-xs rounded-xl bg-background" 
                                 value={newsletterEmail}
                                 onChange={e => setNewsletterEmail(e.target.value)}
                               />
                            </div>
                            <div className="flex gap-2">
                               <Button variant="ghost" onClick={() => setShowNewsletterInvite(false)} className="flex-1 h-10 text-[9px] font-black uppercase tracking-widest">Skip</Button>
                               <Button onClick={handleNewsletterSignup} disabled={isNewsletterProcessing || !newsletterEmail} className="flex-2 h-10 bg-primary text-white font-black uppercase text-[9px] tracking-widest shadow-xl">
                                  {isNewsletterProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> : <ShieldCheck className="w-3.5 h-3.5 mr-2" />}
                                  Join Mission
                               </Button>
                            </div>
                         </div>
                       )}
                    </Card>
                 </motion.div>
               )}

               {isHandoffActive && (
                  <div className="p-4 bg-green-500/5 rounded-2xl border border-green-500/20 flex items-center gap-3 animate-fade-in-up">
                     <ShieldCheck className="w-5 h-5 text-green-600" />
                     <p className="text-[9px] font-bold text-green-700 uppercase tracking-widest">A technical orchestrator has joined this mesh.</p>
                  </div>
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
                 <>
                   <form onSubmit={handleSubmit} className="relative">
                      <Input placeholder={isHandoffActive ? "Reply to team..." : "Type a message..."} value={input} onChange={e => setInput(e.target.value)} className="h-12 pr-12 rounded-xl bg-background border-border/50 font-bold text-xs" disabled={isLoading} />
                      <Button type="submit" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-10 w-10 rounded-lg shadow-lg" disabled={isLoading || !input.trim()}><SendHorizontal className="w-4 h-4" /></Button>
                   </form>
                   <div className="mt-4 flex items-center justify-center gap-2 opacity-30 select-none">
                      <ShieldCheck className="w-3 h-3 text-primary" />
                      <span className="text-[7px] font-black uppercase tracking-[0.4em]">APN-VISITOR-MESH-STABILIZED</span>
                   </div>
                 </>
               ) : (
                 <div className="py-2 text-center">
                    <p className="text-[8px] font-black uppercase tracking-[0.3em] opacity-40">Awaiting preference selection...</p>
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
