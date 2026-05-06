
'use client';

import { useState, useEffect } from 'react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { collection, addDoc, serverTimestamp, doc } from 'firebase/firestore';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Clock, 
  Calendar as CalendarIcon, 
  Zap, 
  Loader2, 
  CheckCircle2, 
  Terminal, 
  Cpu, 
  ShieldCheck,
  Globe,
  Activity,
  Layers,
  Fingerprint,
  Radio,
  Search,
  ChevronRight
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { format, startOfDay } from "date-fns";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from "@/components/ui/badge";
import { sendConsultationEmails } from '@/ai/flows/send-consultation-email-flow';

const DEFAULT_SETTINGS = {
  heroTitle: "Schedule",
  heroAccent: "Discovery",
  heroSubtitle: "Initialize a high-bandwidth technical consultation with our lead architects to map your next high-performance ecosystem.",
  topics: [
    "Custom Software Development",
    "Cloud Infrastructure & Mesh",
    "Agentic AI Integration",
    "UI/UX Neural Strategy",
    "E-commerce Core Engineering",
    "Enterprise ERP Kernels",
    "Zero-Trust Security Audit"
  ],
  timeSlots: [
    "09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"
  ],
  policyTitle: "Discovery Policy",
  policyDesc: "All discovery nodes are strictly confidential. We provide a zero-cost 30-minute technical roadmap as a prerequisite for V8 mesh engagement. Security protocols verified."
};

export default function ConsultationsPage() {
  const db = useFirestore();
  const [mounted, setMounted] = useState(false);
  const [today, setToday] = useState<Date>(new Date());
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [timeSlot, setTimeSlot] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    topic: '',
    objective: ''
  });

  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "consultations") : null, [db]);
  const { data: remoteSettings } = useDoc(settingsRef);
  const settings = remoteSettings || DEFAULT_SETTINGS;

  useEffect(() => {
    setMounted(true);
    setToday(startOfDay(new Date()));
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !date || !timeSlot) {
      if (!date) toast({ title: "Date Node Missing", description: "Please select a temporal coordinate.", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    const consultationRef = collection(db, 'consultations');
    const data = {
      ...formData,
      date: format(date, "yyyy-MM-dd"),
      timeSlot,
      status: 'Scheduled',
      createdAt: serverTimestamp()
    };

    addDoc(consultationRef, data)
      .then(() => {
        // Dispatch Email Propagation via Genkit Flow
        sendConsultationEmails({
          clientName: formData.name,
          clientEmail: formData.email,
          date: format(date, "MMMM dd, yyyy"),
          timeSlot,
          topic: formData.topic
        });

        toast({
          title: "Protocol Initialized",
          description: "Discovery session scheduled and node alerts propagated via SMTP.",
        });
        setFormData({ name: '', email: '', company: '', topic: '', objective: '' });
        setDate(undefined);
        setTimeSlot("");
      })
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: consultationRef.path,
          operation: 'create',
          requestResourceData: data
        }));
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      
      <main className="pt-28 md:pt-40 lg:pt-48 pb-20 md:pb-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          
          <div className="text-center mb-16 md:mb-24">
            <div className="flex items-center justify-center gap-3 text-primary mb-6">
              <Activity className="w-5 h-5 animate-pulse" />
              <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Discovery Protocol v8.4</span>
            </div>
            <h1 className="text-4xl md:text-7xl lg:text-8xl font-editorial tracking-tighter uppercase mb-8 leading-none">
              {settings.heroTitle} <span className="text-primary">{settings.heroAccent}</span>
            </h1>
            <p className="text-sm md:text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto font-light">
              {settings.heroSubtitle}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-8 lg:gap-16 items-start">
            
            {/* Left Node: Temporal Matrix */}
            <div className="lg:col-span-7 space-y-8">
               <Card className="bg-secondary/10 border-white/5 p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] to-transparent pointer-events-none" />
                  
                  <div className="relative z-10 space-y-10">
                    <div className="flex items-center justify-between">
                       <div className="space-y-1">
                          <h3 className="text-xl md:text-3xl font-headline font-bold uppercase tracking-tight">Temporal <span className="text-primary">Coordinates</span></h3>
                          <p className="text-[8px] uppercase font-bold tracking-widest text-muted-foreground opacity-60">Mapping target node sync</p>
                       </div>
                       <div className="p-3 bg-background border border-white/5 rounded-xl shadow-xl">
                          <CalendarIcon className="w-6 h-6 text-primary" />
                       </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-10">
                       <div className="space-y-6">
                          <div className="flex items-center justify-between ml-1">
                            <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground">Select Sync Date</Label>
                            <div className="flex items-center gap-1.5">
                               <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                               <span className="text-[8px] font-mono font-bold text-green-500 uppercase tracking-widest">Master_Sync</span>
                            </div>
                          </div>

                          <div className="relative p-0.5 group/cal">
                             <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-primary/40 rounded-tl-sm" />
                             <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-primary/40 rounded-tr-sm" />
                             <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-primary/40 rounded-bl-sm" />
                             <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-primary/40 rounded-br-sm" />

                             <div className="bg-[#08090C] rounded-xl border border-white/5 overflow-hidden min-h-[380px] flex items-center justify-center relative">
                                <div className="absolute inset-0 pointer-events-none opacity-5 bg-[length:100%_2px,3px_100%] z-20" style={{ backgroundImage: 'linear-gradient(rgba(18,16,16,0) 50%,rgba(0,0,0,0.25) 50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))' }} />
                                <div className="absolute inset-0 bg-[size:20px_20px] pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(20,102,204,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(20,102,204,0.02) 1px,transparent 1px)' }} />
                                
                                {mounted ? (
                                  <div className="relative z-10 w-full flex justify-center py-4">
                                    <Calendar
                                      mode="single"
                                      selected={date}
                                      onSelect={setDate}
                                      className="rounded-md border-none font-mono"
                                      disabled={(date) => date < today || date.getDay() === 0 || date.getDay() === 6}
                                      classNames={{
                                        day_selected: "bg-primary text-white font-bold shadow-[0_0_20px_rgba(20,102,204,0.4)]",
                                        day_today: "bg-white/5 text-primary border border-primary/20",
                                        head_cell: "text-muted-foreground uppercase font-bold text-[10px] tracking-widest",
                                        day: "text-xs hover:bg-primary/20 transition-colors h-10 w-10 p-0 rounded-lg",
                                        caption_label: "text-xs font-bold uppercase tracking-[0.2em]"
                                      }}
                                    />
                                  </div>
                                ) : (
                                  <div className="flex flex-col items-center gap-4">
                                    <Loader2 className="w-10 h-10 animate-spin text-primary/20" />
                                    <span className="text-[10px] font-mono uppercase tracking-[0.4em] text-muted-foreground animate-pulse">Syncing_Nodes...</span>
                                  </div>
                                )}
                             </div>
                             
                             <div className="mt-3 flex justify-between items-center px-1">
                                <span className="text-[7px] font-mono text-muted-foreground uppercase tracking-widest">Earth_Sync: 14ms</span>
                                <span className="text-[7px] font-mono text-primary uppercase tracking-widest font-bold">Node_Registry: Active</span>
                             </div>
                          </div>
                       </div>

                       <div className="space-y-8">
                          <div className="space-y-4">
                             <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Available Time Slots</Label>
                             <Select value={timeSlot} onValueChange={setTimeSlot}>
                               <SelectTrigger className="h-14 bg-background/50 border-white/10 rounded-2xl px-6 focus:ring-primary shadow-xl">
                                 <SelectValue placeholder="Identify Time Node" />
                               </SelectTrigger>
                               <SelectContent className="bg-background/95 backdrop-blur-xl border-white/10">
                                 {settings.timeSlots.map(slot => (
                                   <SelectItem key={slot} value={slot} className="py-3 uppercase font-mono text-xs tracking-widest">{slot}</SelectItem>
                                 ))}
                               </SelectContent>
                             </Select>
                          </div>

                          <div className="p-6 bg-primary/5 border border-primary/10 rounded-2xl space-y-6 shadow-inner relative overflow-hidden">
                             <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
                             <div className="flex items-center gap-2 text-primary">
                                <Zap className="w-4 h-4 fill-current" />
                                <span className="text-[10px] font-bold uppercase tracking-widest">Protocol Stats</span>
                             </div>
                             <div className="space-y-3">
                                <div className="flex justify-between text-[9px] uppercase font-bold text-muted-foreground">
                                   <span>Slot Availability</span>
                                   <span className="text-green-500 font-mono">OPTIMAL</span>
                                </div>
                                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                   <div className="h-full bg-primary animate-pulse" style={{ width: '84%' }} />
                                </div>
                             </div>
                             <div className="space-y-3">
                                <div className="flex justify-between text-[9px] uppercase font-bold text-muted-foreground">
                                   <span>Mesh Load</span>
                                   <span className="text-white font-mono">14% CAP</span>
                                </div>
                                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                   <div className="h-full bg-accent" style={{ width: '14%' }} />
                                </div>
                             </div>
                          </div>

                          {date && timeSlot && (
                            <div className="p-6 bg-green-500/5 border border-green-500/20 rounded-2xl animate-in fade-in slide-in-from-bottom-2">
                               <p className="text-[10px] uppercase font-bold text-green-500/70 mb-2">Coordination Summary:</p>
                               <p className="text-sm font-mono font-bold text-white uppercase">
                                 {format(date, "MMM dd, yyyy")} @ {timeSlot}
                               </p>
                            </div>
                          )}
                       </div>
                    </div>
                  </div>
               </Card>

               <div className="p-8 bg-secondary/10 border border-white/5 rounded-[2rem] flex items-start gap-6 shadow-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5">
                     <Terminal className="w-12 h-12 text-primary" />
                  </div>
                  <Terminal className="w-6 h-6 text-primary shrink-0 mt-1" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold uppercase tracking-tight">{settings.policyTitle}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed font-light italic">
                      "&gt; {settings.policyDesc}"
                    </p>
                  </div>
               </div>
            </div>

            {/* Right Node: Identity Registry */}
            <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-32">
               <Card className="bg-[#050608] border border-primary/20 p-8 md:p-12 rounded-[2.5rem] md:rounded-[3rem] shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-[size:40px_40px] pointer-events-none opacity-20" style={{ backgroundImage: 'linear-gradient(rgba(20,102,204,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(20,102,204,0.05) 1px,transparent 1px)' }} />
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] to-transparent pointer-events-none" />
                  
                  <div className="relative z-10 space-y-10 md:space-y-12">
                     <div className="space-y-3">
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-2">
                              <Fingerprint className="w-5 h-5 text-primary" />
                              <span className="text-[8px] font-mono text-primary font-bold uppercase tracking-widest">NODE_INGESTION_V8</span>
                           </div>
                           <div className="flex items-center gap-1">
                              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                              <span className="text-[8px] font-mono text-green-500 font-bold uppercase tracking-widest">MASTER_SYNC</span>
                           </div>
                        </div>
                        <h3 className="text-3xl md:text-5xl font-headline font-bold uppercase tracking-tight leading-none text-white">Identity <span className="text-primary">Registry</span></h3>
                        <p className="text-[10px] md:text-xs uppercase font-bold tracking-widest text-muted-foreground opacity-60 leading-relaxed max-w-xs">Establishing unique identity nodes for secure architectural synchronization.</p>
                     </div>

                     <div className="space-y-8">
                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1 flex items-center gap-3">
                              <Badge variant="outline" className="text-[10px] w-7 h-7 flex items-center justify-center border-primary/30 text-primary font-bold font-mono">01</Badge> 
                              Identity_Node
                           </Label>
                           <Input 
                             placeholder="Full Name / Legal Identity"
                             value={formData.name}
                             onChange={e => setFormData({...formData, name: e.target.value})}
                             required
                             className="h-14 bg-background/50 border-white/10 rounded-2xl px-6 focus:ring-primary shadow-xl text-lg font-headline tracking-tight"
                           />
                        </div>

                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1 flex items-center gap-3">
                              <Badge variant="outline" className="text-[10px] w-7 h-7 flex items-center justify-center border-primary/30 text-primary font-bold font-mono">02</Badge> 
                              Neural_Inbox
                           </Label>
                           <Input 
                             type="email"
                             placeholder="alexander@enterprise-v8.io"
                             value={formData.email}
                             onChange={e => setFormData({...formData, email: e.target.value})}
                             required
                             className="h-14 bg-background/50 border-white/10 rounded-2xl px-6 focus:ring-primary shadow-xl font-mono text-sm"
                           />
                        </div>

                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1 flex items-center gap-3">
                              <Badge variant="outline" className="text-[10px] w-7 h-7 flex items-center justify-center border-primary/30 text-primary font-bold font-mono">03</Badge> 
                              Enterprise_Cluster
                           </Label>
                           <Input 
                             placeholder="Organization / Entity Node"
                             value={formData.company}
                             onChange={e => setFormData({...formData, company: e.target.value})}
                             className="h-14 bg-background/50 border-white/10 rounded-2xl px-6 focus:ring-primary shadow-xl font-medium"
                           />
                        </div>

                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1 flex items-center gap-3">
                              <Badge variant="outline" className="text-[10px] w-7 h-7 flex items-center justify-center border-primary/30 text-primary font-bold font-mono">04</Badge> 
                              How Can We Help You?
                           </Label>
                           <Select value={formData.topic} onValueChange={val => setFormData({...formData, topic: val})}>
                              <SelectTrigger className="h-14 bg-background/50 border-white/10 rounded-2xl px-6 focus:ring-primary shadow-xl">
                                 <SelectValue placeholder="Select Inquiry Type" />
                              </SelectTrigger>
                              <SelectContent className="bg-background/95 backdrop-blur-xl border-white/10">
                                 {settings.topics.map(topic => (
                                    <SelectItem key={topic} value={topic} className="py-3 uppercase font-mono text-[10px] tracking-widest">{topic}</SelectItem>
                                 ))}
                              </SelectContent>
                           </Select>
                        </div>

                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1 flex items-center gap-3">
                              <Badge variant="outline" className="text-[10px] w-7 h-7 flex items-center justify-center border-primary/30 text-primary font-bold font-mono">05</Badge> 
                              Discovery_Objective
                           </Label>
                           <Textarea 
                             placeholder="Briefly describe the architectural challenges..."
                             value={formData.objective}
                             onChange={e => setFormData({...formData, objective: e.target.value})}
                             className="bg-background/50 border-white/10 rounded-2xl px-6 py-4 resize-none h-32 focus:ring-primary shadow-xl leading-relaxed text-sm"
                           />
                        </div>
                     </div>

                     <div className="pt-6 relative group/btn">
                        <div className="absolute -inset-1 bg-primary/20 blur-xl opacity-0 group-hover/btn:opacity-100 transition-opacity rounded-[3rem]" />
                        <Button 
                          type="submit" 
                          disabled={submitting || !date || !timeSlot}
                          className="w-full h-16 md:h-24 bg-primary hover:bg-accent text-white font-bold rounded-2xl md:rounded-[2.5rem] text-lg md:text-2xl gap-4 shadow-[0_0_50px_rgba(20, 102, 204, 0.3)] transition-all active:scale-95 uppercase tracking-[0.2em] relative z-10 overflow-hidden"
                        >
                          <div className="absolute inset-0 holographic-shimmer opacity-20 pointer-events-none" />
                          {submitting ? <Loader2 className="w-8 h-8 animate-spin" /> : <Zap className="w-8 h-8 fill-current" />}
                          {submitting ? 'Propagating...' : 'Authorize Schedule'}
                        </Button>
                     </div>

                     <div className="p-6 bg-secondary/10 border border-white/5 rounded-2xl space-y-4">
                        <div className="flex items-center justify-between text-[8px] font-mono uppercase tracking-[0.3em] text-muted-foreground font-bold">
                           <span className="flex items-center gap-2"><Radio className="w-3 h-3 text-primary animate-pulse" /> Handshake_Status</span>
                           <span className="text-primary">READY_FOR_SYNC</span>
                        </div>
                        <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                           <div className="h-full bg-primary/40 w-full animate-pulse" />
                        </div>
                     </div>
                  </div>
               </Card>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
