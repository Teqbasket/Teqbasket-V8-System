'use client';

import { useState, useEffect, useRef } from 'react';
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
  Terminal, 
  Cpu, 
  ShieldCheck,
  Globe,
  Activity,
  Layers,
  Fingerprint,
  Radio,
  ChevronRight
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { format, startOfDay } from "date-fns";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from "@/components/ui/badge";
import { sendConsultationEmails } from '@/ai/flows/send-consultation-email-flow';
import { cn } from "@/lib/utils";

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

const PROTOCOL_STEPS = [
  { id: "01", label: "Architectural Triage", desc: "Analyzing inquiry nodes.", icon: Layers },
  { id: "02", label: "Lead Assignment", desc: "Mapping a lead architect.", icon: Cpu },
  { id: "03", label: "Handshake Propagation", desc: "Dispatching secure session brief.", icon: Radio },
  { id: "04", label: "Discovery Session", desc: "Synchronizing the roadmap.", icon: ShieldCheck },
];

export default function ConsultationsPage() {
  const db = useFirestore();
  const [mounted, setMounted] = useState(false);
  const [today, setToday] = useState<Date>(new Date());
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [timeSlot, setTimeSlot] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [activeCycleStep, setActiveCycleStep] = useState(0);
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

  const cycleCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setMounted(true);
    setToday(startOfDay(new Date()));
    
    const interval = setInterval(() => {
      setActiveCycleStep(prev => (prev + 1) % PROTOCOL_STEPS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Cycle Diagram Canvas Logic
  useEffect(() => {
    if (!mounted) return;
    const canvas = cycleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    const draw = () => {
      frame++;
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const radius = Math.min(cx, cy) * 0.75;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Orbital Rings
      ctx.strokeStyle = "rgba(20, 102, 204, 0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, radius * 0.6, 0, Math.PI * 2); ctx.stroke();

      // Rotating Scanline
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(frame * 0.015);
      const grad = ctx.createLinearGradient(0, 0, radius, 0);
      grad.addColorStop(0, "transparent");
      grad.addColorStop(1, "rgba(12, 209, 247, 0.2)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(radius, 0); ctx.stroke();
      ctx.restore();

      // Data Packets Orbiting
      const packetCount = 8;
      for (let i = 0; i < packetCount; i++) {
        const angle = (frame * 0.005) + (i * (Math.PI * 2 / packetCount));
        const px = cx + Math.cos(angle) * radius;
        const py = cy + Math.sin(angle) * radius;
        ctx.beginPath();
        ctx.arc(px, py, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = i === activeCycleStep ? "#0CD1F7" : "rgba(255,255,255,0.3)";
        ctx.shadowBlur = i === activeCycleStep ? 10 : 0;
        ctx.shadowColor = "#0CD1F7";
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }, [mounted, activeCycleStep]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;
    if (!date) {
      toast({ title: "Temporal Coordination Error", description: "Please select a date coordinate.", variant: "destructive" });
      return;
    }
    if (!timeSlot) {
      toast({ title: "Node Sync Error", description: "A specific time node must be identified.", variant: "destructive" });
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
        sendConsultationEmails({
          clientName: formData.name,
          clientEmail: formData.email,
          date: format(date, "MMMM dd, yyyy"),
          timeSlot,
          topic: formData.topic
        });
        toast({ title: "Protocol Initialized", description: "Discovery session scheduled and node alerts propagated." });
        setFormData({ name: '', email: '', company: '', topic: '', objective: '' });
        setDate(undefined); setTimeSlot("");
      })
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: consultationRef.path, operation: 'create', requestResourceData: data }));
      })
      .finally(() => setSubmitting(false));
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
            <p className="text-sm md:text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto font-light">{settings.heroSubtitle}</p>
          </div>

          <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-8 lg:gap-16 items-start mb-24 md:mb-32">
            <div className="lg:col-span-7 space-y-8">
               <Card className="bg-secondary/10 border-white/5 p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] to-transparent pointer-events-none" />
                  <div className="relative z-10 space-y-10">
                    <div className="flex items-center justify-between">
                       <div className="space-y-1">
                          <h3 className="text-xl md:text-3xl font-headline font-bold uppercase tracking-tight">Temporal <span className="text-primary">Coordinates</span></h3>
                          <p className="text-[8px] uppercase font-bold tracking-widest text-muted-foreground opacity-60">Mapping target node sync</p>
                       </div>
                       <div className="p-3 bg-background border border-white/5 rounded-xl shadow-xl"><CalendarIcon className="w-6 h-6 text-primary" /></div>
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
                             <div className="bg-[#08090C] rounded-xl border border-white/5 overflow-hidden min-h-[380px] flex items-center justify-center relative">
                                {mounted ? (
                                  <div className="relative z-10 w-full flex justify-center py-4">
                                    <Calendar
                                      mode="single"
                                      selected={date}
                                      onSelect={setDate}
                                      className="rounded-md border-none font-mono"
                                      disabled={(date) => date < today || date.getDay() === 0 || date.getDay() === 6}
                                      classNames={{
                                        day_selected: "bg-primary text-white font-bold shadow-[0_0_20px_rgba(20, 102, 204, 0.4)]",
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
                          </div>
                          {date && timeSlot && (
                            <div className="p-6 bg-green-500/5 border border-green-500/20 rounded-2xl animate-in fade-in">
                               <p className="text-[10px] uppercase font-bold text-green-500/70 mb-2">Coordination Summary:</p>
                               <p className="text-sm font-mono font-bold text-white uppercase">{format(date, "MMM dd, yyyy")} @ {timeSlot}</p>
                            </div>
                          )}
                       </div>
                    </div>
                  </div>
               </Card>
               <div className="p-8 bg-secondary/10 border border-white/5 rounded-[2rem] flex items-start gap-6 shadow-xl relative overflow-hidden group">
                  <Terminal className="w-6 h-6 text-primary shrink-0 mt-1" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold uppercase tracking-tight">{settings.policyTitle}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed font-light italic">"&gt; {settings.policyDesc}"</p>
                  </div>
               </div>
            </div>

            <div className="lg:col-span-5 space-y-8">
               <Card className="bg-[#050608] border border-primary/20 p-8 md:p-12 rounded-[2.5rem] md:rounded-[3rem] shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-[size:40px_40px] pointer-events-none opacity-20" style={{ backgroundImage: 'linear-gradient(rgba(20,102,204,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(20,102,204,0.05) 1px,transparent 1px)' }} />
                  <div className="relative z-10 space-y-10 md:space-y-12">
                     <div className="space-y-3">
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-2">
                              <Fingerprint className="w-5 h-5 text-primary" />
                              <span className="text-[8px] font-mono text-primary font-bold uppercase tracking-widest">NODE_INGESTION_V8</span>
                           </div>
                        </div>
                        <h3 className="text-3xl md:text-5xl font-headline font-bold uppercase tracking-tight leading-none text-white">Identity <span className="text-primary">Registry</span></h3>
                     </div>
                     <div className="space-y-8">
                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1 flex items-center gap-3">
                              <Badge variant="outline" className="text-[10px] w-7 h-7 flex items-center justify-center border-primary/30 text-primary font-bold font-mono">01</Badge> 
                              Identity_Node
                           </Label>
                           <Input placeholder="Full Name / Legal Identity" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required className="h-14 bg-background/50 border-white/10 rounded-2xl px-6" />
                        </div>
                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1 flex items-center gap-3">
                              <Badge variant="outline" className="text-[10px] w-7 h-7 flex items-center justify-center border-primary/30 text-primary font-bold font-mono">02</Badge> 
                              Neural_Inbox
                           </Label>
                           <Input type="email" placeholder="alexander@enterprise-v8.io" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required className="h-14 bg-background/50 border-white/10 rounded-2xl px-6" />
                        </div>
                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1 flex items-center gap-3">
                              <Badge variant="outline" className="text-[10px] w-7 h-7 flex items-center justify-center border-primary/30 text-primary font-bold font-mono">03</Badge> 
                              Enterprise_Cluster
                           </Label>
                           <Input placeholder="Organization / Entity Node" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} className="h-14 bg-background/50 border-white/10 rounded-2xl px-6" />
                        </div>
                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1 flex items-center gap-3">
                              <Badge variant="outline" className="text-[10px] w-7 h-7 flex items-center justify-center border-primary/30 text-primary font-bold font-mono">04</Badge> 
                              How Can We Help You?
                           </Label>
                           <Select value={formData.topic} onValueChange={val => setFormData({...formData, topic: val})}>
                              <SelectTrigger className="h-14 bg-background/50 border-white/10 rounded-2xl px-6">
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
                           <Textarea placeholder="Briefly describe the architectural challenges..." value={formData.objective} onChange={e => setFormData({...formData, objective: e.target.value})} className="bg-background/50 border-white/10 rounded-2xl px-6 py-4 resize-none h-32" />
                        </div>
                     </div>
                     <Button type="submit" disabled={submitting} className="w-full h-14 bg-primary hover:bg-accent text-white font-bold rounded-2xl text-base gap-4 shadow-xl transition-all active:scale-95 uppercase tracking-[0.2em] relative z-10 overflow-hidden">
                       {submitting ? <Loader2 className="w-8 h-8 animate-spin" /> : <Zap className="w-8 h-8 fill-current" />}
                       {submitting ? 'Propagating...' : 'Authorize Schedule'}
                     </Button>
                  </div>
               </Card>
            </div>
          </form>

          {/* WHAT HAPPENS NEXT? CIRCULAR CYCLE DIAGRAM - COMPACT VERSION */}
          <section className="relative py-16 md:py-20 overflow-hidden rounded-[2rem] md:rounded-[3rem] bg-[#050608] border border-white/5">
            <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
              <div className="text-center mb-10 md:mb-14">
                <div className="flex items-center justify-center gap-2 text-accent mb-4">
                  <Zap className="w-4 h-4 animate-pulse" />
                  <span className="font-bold uppercase tracking-[0.4em] text-[8px]">Lifecycle Handshake Protocol</span>
                </div>
                <h2 className="text-3xl md:text-5xl lg:text-6xl font-editorial tracking-tighter uppercase leading-[0.85]">
                  What Happens <span className="text-primary">Next?</span>
                </h2>
                <p className="text-muted-foreground text-xs md:text-base font-light leading-relaxed max-w-xl mx-auto mt-4">
                  Initializing your discovery session triggers a multi-stage propagation process across our architectural mesh.
                </p>
              </div>

              <div className="relative aspect-square max-w-[280px] sm:max-w-[400px] md:max-w-[500px] lg:max-w-[550px] mx-auto flex items-center justify-center mb-12 lg:mb-20">
                <canvas ref={cycleCanvasRef} className="absolute inset-0 w-full h-full pointer-events-none opacity-80" />
                
                {/* Central Core */}
                <div className="relative z-20 w-24 h-24 sm:w-32 md:w-40 lg:w-44 bg-background border border-primary/20 rounded-full flex flex-col items-center justify-center text-center p-4 md:p-8 shadow-[0_0_50px_rgba(20, 102, 204, 0.15)] group">
                   <div className="p-2 sm:p-3 bg-primary/10 rounded-xl mb-1 sm:mb-2 group-hover:scale-110 transition-transform">
                      <Cpu className="w-6 h-6 md:w-10 lg:w-12 text-primary animate-spin" style={{ animationDuration: '8s' }} />
                   </div>
                   <h3 className="font-headline font-bold text-[8px] sm:text-sm md:text-lg lg:text-xl uppercase tracking-tighter leading-none">V8<span className="text-primary">MESH</span></h3>
                </div>

                {/* Satellite Steps */}
                {PROTOCOL_STEPS.map((step, i) => {
                  const angle = (i / PROTOCOL_STEPS.length) * Math.PI * 2 - Math.PI / 2;
                  const dist = 42; 
                  const isActive = activeCycleStep === i;

                  return (
                    <div 
                      key={step.id}
                      className={cn(
                        "absolute z-30 transition-all duration-1000 flex flex-col items-center",
                        isActive ? "scale-105 md:scale-110" : "opacity-20 grayscale"
                      )}
                      style={{
                        left: `${50 + Math.cos(angle) * dist}%`,
                        top: `${50 + Math.sin(angle) * dist}%`,
                        transform: 'translate(-50%, -50%)'
                      }}
                    >
                      <div className={cn(
                        "p-2.5 sm:p-4 md:p-5 lg:p-6 bg-secondary/30 backdrop-blur-3xl border rounded-xl md:rounded-2xl shadow-2xl transition-all duration-700",
                        isActive ? "border-primary bg-primary/5 shadow-primary/20" : "border-white/5"
                      )}>
                        <step.icon className={cn("w-4 h-4 sm:w-6 md:w-7 lg:w-8", isActive ? "text-primary" : "text-white/20")} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                 {PROTOCOL_STEPS.map((step, i) => (
                    <div 
                      key={step.id}
                      className={cn(
                        "p-5 md:p-6 bg-secondary/10 border transition-all duration-500 rounded-2xl relative overflow-hidden",
                        activeCycleStep === i ? "border-primary bg-primary/[0.03] -translate-y-1 shadow-xl" : "border-white/5 opacity-50"
                      )}
                    >
                       <div className="flex items-center justify-between mb-3">
                          <Badge variant="outline" className={cn("text-[8px] font-mono", activeCycleStep === i ? "border-primary text-primary" : "border-white/10")}>STEP_{step.id}</Badge>
                          {activeCycleStep === i && <Zap className="w-3 h-3 text-primary animate-pulse" />}
                       </div>
                       <h4 className="text-sm md:text-lg font-headline font-bold uppercase tracking-tight mb-1">{step.label}</h4>
                       <p className="text-[10px] md:text-xs text-muted-foreground leading-relaxed font-light">{step.desc}</p>
                    </div>
                 ))}
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
