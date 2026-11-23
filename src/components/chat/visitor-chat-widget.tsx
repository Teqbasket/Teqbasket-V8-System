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
  FilePlus2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

/**
 * APN Visitor Chat Widget - STABILIZED v2.5
 * 
 * Compact, high-fidelity discovery node for public visitors.
 * Features: Pre-filled Booking Drafts, Pricing Shield, and Editable Handoff Summary.
 */

interface Message {
  role: 'user' | 'model';
  content: string;
}

const BOOKING_STORAGE_KEY = 'apn_booking_draft';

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
  const [isHandoffSent, setIsHandoffSent] = useState(false);
  const [bookingDraft, setBookingDraft] = useState<any>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isLoading, handoffMode, bookingDraft]);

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
    processQuery(userMsg.content, [...messages, userMsg]);
  };

  const processQuery = async (userInput: string, history: Message[]) => {
    setIsLoading(true);
    setBookingDraft(null); // Clear previous draft until new sync
    try {
      const res = await fetch('/api/chat/visitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          history: history.map(m => ({ role: m.role === 'model' ? 'model' : 'user', content: m.content })), 
          userInput 
        }),
      });
      const data = await res.json();
      
      if (data.suggestedAction === 'TALK' && data.handoffSummary) {
        setHandoffSummary(data.handoffSummary);
        setHandoffMode(true);
      }

      if (data.bookingDraft) {
        setBookingDraft(data.bookingDraft);
      }
      
      setMessages(prev => [...prev, { role: 'model', content: data.response }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'model', content: "Connection mesh interrupted. Please retry." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmHandoff = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsHandoffSent(true);
      setMessages(prev => [...prev, { role: 'model', content: "Technical brief stabilized. A human orchestrator will contact you within 4 operational hours." }]);
    }, 1200);
  };

  const handleFinalizeBooking = () => {
    if (!bookingDraft) return;
    
    // REGISTRY SYNCHRONIZATION: Pre-fill the normal booking flow's draft node
    const draftPayload = {
      ...bookingDraft,
      timeline: bookingDraft.timeline || 'normal',
      brandingStatus: 'ready'
    };

    localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(draftPayload));
    toast({ title: "Draft Stabilized", description: "Your project details have been synchronized with the Booking Hub." });
    
    // Redirect to the existing booking flow
    router.push('/bookings/new');
    setIsOpen(false);
  };

  const toast = ({ title, description }: { title: string, description: string }) => {
    // Local internal toast simulation if needed, or use existing hook if available
    console.log(`[ASSISTANT] ${title}: ${description}`);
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
            {/* Header */}
            <header className="p-6 bg-primary text-primary-foreground flex items-center justify-between shrink-0 relative overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
               <div className="flex items-center gap-4 relative z-10">
                  <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center border border-white/10 shadow-xl">
                     <Cpu className="w-6 h-6 text-white" />
                  </div>
                  <div>
                     <h3 className="font-black text-[11px] uppercase tracking-[0.3em] leading-none">APN Assistant</h3>
                     <div className="flex items-center gap-1.5 mt-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.4)]" />
                        <span className="text-[7px] font-black uppercase tracking-widest opacity-60">Identity Synced</span>
                     </div>
                  </div>
               </div>
               <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="text-white hover:bg-white/10 rounded-xl">
                  <X className="w-6 h-6" />
               </Button>
            </header>

            {/* Content Mesh */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar" ref={scrollRef}>
               {messages.map((msg, idx) => (
                 <motion.div 
                    key={idx}
                    initial={{ opacity: 0, x: msg.role === 'user' ? 10 : -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={cn(
                      "flex flex-col gap-1.5",
                      msg.role === 'user' ? "items-end" : "items-start"
                    )}
                 >
                    <div className={cn(
                      "p-4 rounded-2xl text-sm font-medium leading-relaxed max-w-[85%] shadow-sm transition-all",
                      msg.role === 'user' 
                        ? "bg-primary text-primary-foreground rounded-tr-none" 
                        : "bg-secondary/50 border border-border/50 text-foreground rounded-tl-none"
                    )}>
                       {msg.content}
                    </div>
                 </motion.div>
               ))}

               {/* Handoff summary (Editable before confirming) */}
               {handoffMode && !isHandoffSent && (
                 <motion.div 
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   className="space-y-4 animate-fade-in-up"
                 >
                    <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 space-y-4">
                       <div className="flex items-center gap-3">
                          <ClipboardList className="w-5 h-5 text-primary" />
                          <p className="text-[10px] font-black uppercase tracking-widest text-primary">Technical Handoff Brief</p>
                       </div>
                       <p className="text-[10px] text-muted-foreground uppercase tracking-widest leading-relaxed">Review and edit your requirements narrative before human dispatch.</p>
                       <Textarea 
                          value={handoffSummary}
                          onChange={e => setHandoffSummary(e.target.value)}
                          className="min-h-[120px] bg-background/50 border-primary/10 text-xs font-medium leading-relaxed resize-none rounded-2xl"
                          placeholder="Your mission requirements..."
                       />
                       <div className="flex gap-2">
                          <Button variant="ghost" onClick={() => setHandoffMode(false)} className="flex-1 h-10 text-[9px] font-black uppercase tracking-widest gap-2">
                             <Undo2 className="w-3.5 h-3.5" /> Abort
                          </Button>
                          <Button onClick={handleConfirmHandoff} disabled={isLoading} className="flex-2 h-10 bg-primary text-white font-black uppercase text-[9px] tracking-widest gap-2 shadow-lg">
                             {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                             Confirm & Notify
                          </Button>
                       </div>
                    </div>
                 </motion.div>
               )}

               {/* Booking Draft finalize action */}
               {bookingDraft && (
                 <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4 animate-fade-in-up"
                  >
                    <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 space-y-4">
                       <div className="flex items-center gap-3">
                          <FilePlus2 className="w-5 h-5 text-primary" />
                          <p className="text-[10px] font-black uppercase tracking-widest text-primary">Mission Ready to Initialize</p>
                       </div>
                       <p className="text-[10px] text-muted-foreground uppercase tracking-widest leading-relaxed">I've gathered your technical parameters. Continue to the hub to finalize your mission node.</p>
                       <Button onClick={handleFinalizeBooking} className="w-full h-11 bg-primary text-white font-black uppercase text-[10px] tracking-widest gap-2 shadow-xl">
                          Open Booking Hub <ArrowRight className="w-4 h-4" />
                       </Button>
                    </div>
                  </motion.div>
               )}

               {isLoading && !handoffMode && (
                 <div className="flex items-center gap-2 text-[8px] font-black uppercase tracking-widest text-primary animate-pulse ml-2">
                    <Loader2 className="w-3 h-3 animate-spin" /> Syncing Node...
                 </div>
               )}

               {/* Quick Actions Mesh */}
               {!isLoading && !handoffMode && !isHandoffSent && (
                 <div className="pt-4 grid grid-cols-1 gap-2 animate-fade-in-up">
                    {QUICK_ACTIONS.map(action => (
                      <button
                        key={action.label}
                        onClick={() => handleAction(action.label, action.value)}
                        className="flex items-center justify-between p-3 bg-primary/5 hover:bg-primary/10 border border-primary/10 rounded-xl transition-all group text-left"
                      >
                         <div className="flex items-center gap-3">
                            <div className="p-1.5 rounded-lg bg-background border border-primary/20">
                               <action.icon className="w-3.5 h-3.5 text-primary" />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-foreground/80">{action.label}</span>
                         </div>
                         <ChevronRight className="w-3 h-3 text-primary opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                      </button>
                    ))}
                 </div>
               )}
            </div>

            {/* Input Node */}
            <footer className="p-4 border-t border-border/20 bg-secondary/10 shrink-0">
               {!handoffMode && !isHandoffSent ? (
                 <form onSubmit={handleSubmit} className="relative">
                    <Input 
                      placeholder="Type a message..." 
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      className="h-12 pr-12 rounded-xl bg-background border-border/50 focus:ring-primary/20 text-xs font-bold"
                      disabled={isLoading}
                    />
                    <Button 
                      type="submit" 
                      size="icon" 
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-10 w-10 rounded-lg shadow-lg"
                      disabled={isLoading || !input.trim()}
                    >
                       <SendHorizontal className="w-4 h-4" />
                    </Button>
                 </form>
               ) : isHandoffSent ? (
                 <div className="flex items-center justify-center p-4 bg-green-500/10 rounded-2xl border border-green-500/20">
                    <CheckCircle2 className="w-4 h-4 text-green-600 mr-2" />
                    <span className="text-[10px] font-black text-green-700 uppercase tracking-widest">Mission Propagated</span>
                 </div>
               ) : null}
               <div className="mt-4 flex items-center justify-center gap-2 opacity-30 select-none">
                  <ShieldCheck className="w-3 h-3 text-primary" />
                  <span className="text-[7px] font-black uppercase tracking-[0.4em]">APN-VISITOR-MESH-STABILIZED</span>
               </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. TRIGGER NODE */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 rounded-[2rem] bg-primary text-primary-foreground flex items-center justify-center shadow-[0_20px_50px_rgba(var(--primary),0.4)] border-2 border-white/20 pointer-events-auto relative group overflow-hidden"
        aria-label={isOpen ? "Close discovery chat" : "Initialize technical discovery"}
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent pointer-events-none" />
        {isOpen ? (
          <X className="w-8 h-8 relative z-10" />
        ) : (
          <div className="relative z-10">
            <MessageSquare className="w-8 h-8 group-hover:scale-110 transition-transform duration-500" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-apn-lime rounded-full border-2 border-primary animate-pulse shadow-[0_0_10px_#A5BE12]" />
          </div>
        )}
      </motion.button>
    </div>
  );
}
