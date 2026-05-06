'use client';

import { useState, useEffect } from 'react';
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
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
  Globe
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { format, startOfDay } from "date-fns";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const TIME_SLOTS = [
  "09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"
];

export default function ConsultationPage() {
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
    topic: ''
  });

  useEffect(() => {
    setMounted(true);
    setToday(startOfDay(new Date()));
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !date || !timeSlot) {
      if (!date) toast({ title: "Date Node Missing", description: "Please select a temporal coordinate for the discovery session.", variant: "destructive" });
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
        toast({
          title: "Protocol Initialized",
          description: "Your discovery session has been scheduled in the V8 mesh.",
        });
        setFormData({ name: '', email: '', company: '', topic: '' });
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
              <Clock className="w-5 h-5 animate-pulse" />
              <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Discovery Protocol v8.4</span>
            </div>
            <h1 className="text-4xl md:text-7xl lg:text-8xl font-editorial tracking-tighter uppercase mb-8 leading-none">
              Schedule <span className="text-primary">Discovery</span>
            </h1>
            <p className="text-sm md:text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto font-light">
              Initialize a high-bandwidth technical consultation with our lead architects to map your next high-performance ecosystem.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-8 lg:gap-16 items-start">
            
            {/* Left: Scheduling Matrix */}
            <div className="lg:col-span-7 space-y-8">
               <Card className="bg-secondary/10 border-white/5 p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] to-transparent pointer-events-none" />
                  
                  <div className="relative z-10 space-y-10">
                    <div className="flex items-center justify-between">
                       <h3 className="text-xl md:text-3xl font-headline font-bold uppercase tracking-tight">Temporal <span className="text-primary">Coordinates</span></h3>
                       <div className="p-3 bg-background border border-white/5 rounded-xl">
                          <CalendarIcon className="w-6 h-6 text-primary" />
                       </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-10">
                       <div className="space-y-4">
                          <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Select Date</Label>
                          <div className="bg-background/50 rounded-2xl p-4 border border-white/5 inline-block min-h-[350px] min-w-[280px] flex items-center justify-center">
                             {mounted ? (
                               <Calendar
                                 mode="single"
                                 selected={date}
                                 onSelect={setDate}
                                 className="rounded-md border-none"
                                 disabled={(date) => date < today || date.getDay() === 0 || date.getDay() === 6}
                               />
                             ) : (
                               <div className="flex flex-col items-center gap-3">
                                 <Loader2 className="w-8 h-8 animate-spin text-primary/20" />
                                 <span className="text-[8px] font-mono uppercase tracking-widest text-muted-foreground">Calibrating_Calendar...</span>
                               </div>
                             )}
                          </div>
                       </div>

                       <div className="space-y-8">
                          <div className="space-y-4">
                             <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Available Slots</Label>
                             <Select value={timeSlot} onValueChange={setTimeSlot}>
                               <SelectTrigger className="h-14 bg-background/50 border-white/10 rounded-2xl px-6 focus:ring-primary">
                                 <SelectValue placeholder="Sync Time Node" />
                               </SelectTrigger>
                               <SelectContent className="bg-background/95 backdrop-blur-xl border-white/10">
                                 {TIME_SLOTS.map(slot => (
                                   <SelectItem key={slot} value={slot} className="py-3 uppercase font-mono text-xs tracking-widest">{slot}</SelectItem>
                                 ))}
                               </SelectContent>
                             </Select>
                          </div>

                          <div className="p-6 bg-primary/5 border border-primary/10 rounded-2xl space-y-4">
                             <div className="flex items-center gap-2 text-primary">
                                <Zap className="w-4 h-4 fill-current" />
                                <span className="text-[10px] font-bold uppercase tracking-widest">Protocol Stats</span>
                             </div>
                             <div className="space-y-2">
                                <div className="flex justify-between text-[9px] uppercase font-bold text-muted-foreground">
                                   <span>Slot Availability</span>
                                   <span className="text-white">Optimal</span>
                                </div>
                                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                   <div className="h-full bg-primary" style={{ width: '84%' }} />
                                </div>
                             </div>
                          </div>
                       </div>
                    </div>
                  </div>
               </Card>

               <div className="p-8 bg-secondary/10 border border-white/5 rounded-[2rem] flex items-start gap-6">
                  <Terminal className="w-6 h-6 text-primary shrink-0 mt-1" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold uppercase tracking-tight">Discovery Protocol</p>
                    <p className="text-xs text-muted-foreground leading-relaxed font-light italic">
                      "&gt; All discovery nodes are strictly confidential. We provide a zero-cost 30-minute technical roadmap as a prerequisite for V8 mesh engagement."
                    </p>
                  </div>
               </div>
            </div>

            {/* Right: Identity & Topic Ingestion */}
            <div className="lg:col-span-5 space-y-8 sticky top-32">
               <Card className="bg-[#050608] border-primary/20 p-8 md:p-12 rounded-[2.5rem] md:rounded-[3rem] shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] to-transparent pointer-events-none" />
                  
                  <div className="relative z-10 space-y-10">
                     <div className="space-y-2">
                        <h3 className="text-2xl md:text-4xl font-headline font-bold uppercase tracking-tight">Identity <span className="text-primary">Mesh</span></h3>
                        <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground opacity-60">Initializing handhshake</p>
                     </div>

                     <div className="space-y-6">
                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Identity Node</Label>
                           <Input 
                             placeholder="e.g. Alexander Vance"
                             value={formData.name}
                             onChange={e => setFormData({...formData, name: e.target.value})}
                             required
                             className="h-14 bg-background border-white/10 rounded-2xl px-6 focus:ring-primary"
                           />
                        </div>
                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Neural Inbox</Label>
                           <Input 
                             type="email"
                             placeholder="alexander@enterprise-v8.io"
                             value={formData.email}
                             onChange={e => setFormData({...formData, email: e.target.value})}
                             required
                             className="h-14 bg-background border-white/10 rounded-2xl px-6 focus:ring-primary"
                           />
                        </div>
                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Enterprise Cluster</Label>
                           <Input 
                             placeholder="Company / Organization"
                             value={formData.company}
                             onChange={e => setFormData({...formData, company: e.target.value})}
                             className="h-14 bg-background border-white/10 rounded-2xl px-6 focus:ring-primary"
                           />
                        </div>
                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Discovery Topic</Label>
                           <Textarea 
                             placeholder="Briefly describe the architectural challenges..."
                             value={formData.topic}
                             onChange={e => setFormData({...formData, topic: e.target.value})}
                             className="bg-background border-white/10 rounded-2xl px-6 py-4 resize-none h-32 focus:ring-primary"
                           />
                        </div>
                     </div>

                     <Button 
                       type="submit" 
                       disabled={submitting || !date || !timeSlot}
                       className="w-full h-16 md:h-24 bg-primary hover:bg-accent text-white font-bold rounded-2xl md:rounded-[2.5rem] text-lg md:text-2xl gap-4 shadow-2xl shadow-primary/30 transition-all active:scale-95 uppercase tracking-[0.2em]"
                     >
                       {submitting ? <Loader2 className="w-8 h-8 animate-spin" /> : <ShieldCheck className="w-8 h-8" />}
                       {submitting ? 'Propagating...' : 'Authorize Schedule'}
                     </Button>

                     <div className="flex items-center justify-center gap-6 pt-4">
                        <div className="flex items-center gap-2">
                           <CheckCircle2 className="w-4 h-4 text-green-500" />
                           <span className="text-[9px] font-mono font-bold text-muted-foreground uppercase tracking-widest">Verified node</span>
                        </div>
                        <div className="flex items-center gap-2">
                           <Globe className="w-4 h-4 text-primary" />
                           <span className="text-[9px] font-mono font-bold text-muted-foreground uppercase tracking-widest">Global mesh sync</span>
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
