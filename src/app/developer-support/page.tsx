
'use client';

import { useState } from 'react';
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Terminal, 
  Cpu, 
  Zap, 
  Send, 
  ShieldCheck, 
  Loader2, 
  Globe, 
  Layers, 
  Activity,
  Code
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { sendDeveloperSupportEmail } from '@/ai/flows/send-developer-support-email-flow';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "API Integration",
  "Deployment Mesh",
  "V8 Isolate Optimization",
  "Security Audit",
  "Infrastructure Scaling",
  "Database Synthesis"
];

const ENVIRONMENTS = [
  "Local Node (Development)",
  "Cloud Workspace",
  "Edge Isolate (Production)",
  "Staging Mesh"
];

const REGIONS = [
  "Global Mesh (Any)",
  "NA-East (Virginia)",
  "EU-Central (Frankfurt)",
  "Asia-South (Mumbai)",
  "SA-East (São Paulo)"
];

export default function DeveloperSupportPage() {
  const db = useFirestore();
  const [submitting, setSubmitting] = useState(false);
  const [logs, setLogs] = useState<string[]>(["Terminal online. Awaiting handshake initialization..."]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: '',
    environment: '',
    region: '',
    subject: '',
    message: ''
  });

  const addLog = (msg: string) => {
    setLogs(prev => [...prev.slice(-5), `> ${msg}`]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;
    if (!formData.category || !formData.environment) {
      toast({ title: "Configuration Missing", description: "All technical selectors must be identified.", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    addLog("Establishing SMTP Tunnel Mesh...");
    addLog("Synchronizing neural encryption keys...");
    
    try {
      // 1. Data Ingestion to Registry
      const devSupportRef = collection(db, 'developer_support');
      const inquiryData = {
        ...formData,
        status: 'New',
        createdAt: serverTimestamp()
      };

      addDoc(devSupportRef, inquiryData)
        .catch(async (error) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: devSupportRef.path,
            operation: 'create',
            requestResourceData: inquiryData
          }));
        });

      // 2. SMTP Propagation via AI Flow
      const response = await sendDeveloperSupportEmail({
        devName: formData.name,
        devEmail: formData.email,
        category: formData.category,
        environment: formData.environment,
        region: formData.region || "Global",
        subject: formData.subject,
        message: formData.message
      });

      addLog(`Handshake confirmed: ${response.nodeId}`);
      addLog(`Status: ${response.propagationStatus}`);
      addLog("Node propagated to Engineering Cluster.");
      
      toast({
        title: "Node Propagated",
        description: "Your support packet and handshake confirmation have been dispatched.",
      });
      
      setFormData({
        name: '', email: '', category: '', environment: '', region: '', subject: '', message: ''
      });
    } catch (error) {
      addLog("FATAL: Propagation rejected by SMTP tunnel.");
      toast({
        title: "Dispatch Failure",
        description: "The V8 mesh rejected the SMTP handshake. Contact sysadmin.",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      
      <main className="pt-28 md:pt-40 lg:pt-48 pb-20 md:pb-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 items-start">
            
            {/* Architectural Info Side */}
            <div className="lg:col-span-5 space-y-12 lg:sticky lg:top-40">
               <div>
                  <div className="flex items-center gap-3 text-primary mb-6">
                    <Code className="w-6 h-6" />
                    <span className="font-bold uppercase tracking-[0.4em] text-[10px] sm:text-xs">Dev_Support_Mesh v8.4</span>
                  </div>
                  <h1 className="text-5xl md:text-7xl lg:text-8xl font-editorial tracking-tighter uppercase mb-6 leading-[0.9]">
                    Developer <span className="text-primary">Support</span>
                  </h1>
                  <p className="text-sm md:text-lg text-muted-foreground leading-relaxed font-light">
                    Direct architectural sync for technical teams building on the Teqbasket V8 Ecosystem. Initialize an inquiry for deep-mesh triage and Gmail notification.
                  </p>
               </div>

               <div className="grid gap-6">
                  <SupportFeature icon={Cpu} title="V8 Optimization" desc="Fine-tune your runtime isolates." />
                  <SupportFeature icon={Layers} title="Deployment Tunnels" desc="Orchestrate planetary propagation." />
                  <SupportFeature icon={ShieldCheck} title="Zero-Trust Audits" desc="Verify identity node security." />
               </div>

               <div className="p-8 bg-secondary/10 border border-white/5 rounded-[2rem] shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-6 opacity-5">
                    <Activity className="w-16 h-16 text-primary" />
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground mb-4">Propagation Telemetry</p>
                  <div className="space-y-2 font-mono text-[10px] text-primary/70 leading-relaxed">
                     {logs.map((log, i) => (
                       <div key={i} className={cn(i === logs.length - 1 && "animate-pulse")}>{log}</div>
                     ))}
                  </div>
               </div>
            </div>

            {/* Ingestion Terminal Side */}
            <div className="lg:col-span-7">
               <div className="bg-[#050608] border border-primary/20 p-8 md:p-12 lg:p-16 rounded-[2.5rem] md:rounded-[4rem] shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-[size:40px_40px] pointer-events-none opacity-20" style={{ backgroundImage: 'linear-gradient(rgba(20,102,204,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(20,102,204,0.05) 1px,transparent_1px)' }} />
                  
                  <form onSubmit={handleSubmit} className="relative z-10 space-y-8 md:space-y-10">
                     <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Identity_Node</Label>
                           <Input 
                             placeholder="Full Name" 
                             value={formData.name}
                             onChange={e => setFormData({...formData, name: e.target.value})}
                             required 
                             className="h-14 bg-background/50 border-white/10 rounded-2xl px-6" 
                           />
                        </div>
                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Neural_Inbox</Label>
                           <Input 
                             type="email" 
                             placeholder="developer@v8mesh.io" 
                             value={formData.email}
                             onChange={e => setFormData({...formData, email: e.target.value})}
                             required 
                             className="h-14 bg-background/50 border-white/10 rounded-2xl px-6" 
                           />
                        </div>
                     </div>

                     <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Category_Node</Label>
                           <Select value={formData.category} onValueChange={val => setFormData({...formData, category: val})}>
                              <SelectTrigger className="h-14 bg-background/50 border-white/10 rounded-2xl px-6">
                                 <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <SelectContent>
                                 {CATEGORIES.map(cat => <SelectItem key={cat} value={cat} className="text-xs uppercase font-mono">{cat}</SelectItem>)}
                              </SelectContent>
                           </Select>
                        </div>
                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Env_Isolate</Label>
                           <Select value={formData.environment} onValueChange={val => setFormData({...formData, environment: val})}>
                              <SelectTrigger className="h-14 bg-background/50 border-white/10 rounded-2xl px-6">
                                 <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <SelectContent>
                                 {ENVIRONMENTS.map(env => <SelectItem key={env} value={env} className="text-xs uppercase font-mono">{env}</SelectItem>)}
                              </SelectContent>
                           </Select>
                        </div>
                        <div className="space-y-3 md:col-span-2 lg:col-span-1">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Mesh_Region</Label>
                           <Select value={formData.region} onValueChange={val => setFormData({...formData, region: val})}>
                              <SelectTrigger className="h-14 bg-background/50 border-white/10 rounded-2xl px-6">
                                 <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <SelectContent>
                                 {REGIONS.map(reg => <SelectItem key={reg} value={reg} className="text-xs uppercase font-mono">{reg}</SelectItem>)}
                              </SelectContent>
                           </Select>
                        </div>
                     </div>

                     <div className="space-y-3">
                        <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Communication_Topic</Label>
                        <Input 
                          placeholder="e.g. Latency spikes in NA-East isolates" 
                          value={formData.subject}
                          onChange={e => setFormData({...formData, subject: e.target.value})}
                          required 
                          className="h-14 bg-background/50 border-white/10 rounded-2xl px-6" 
                        />
                     </div>

                     <div className="space-y-3">
                        <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Technical_Payload</Label>
                        <Textarea 
                          placeholder="Describe the architectural failure or optimization requirement..." 
                          value={formData.message}
                          onChange={e => setFormData({...formData, message: e.target.value})}
                          required 
                          rows={6} 
                          className="bg-background/50 border-white/10 rounded-2xl px-6 py-4 resize-none leading-relaxed" 
                        />
                     </div>

                     <Button 
                       type="submit" 
                       disabled={submitting}
                       className="w-full h-16 md:h-24 bg-primary hover:bg-accent text-white font-bold rounded-2xl md:rounded-3xl text-lg md:text-2xl gap-4 shadow-2xl shadow-primary/30 transition-all active:scale-95 uppercase tracking-[0.2em]"
                     >
                       {submitting ? <Loader2 className="w-8 h-8 animate-spin" /> : <Send className="w-8 h-8" />}
                       {submitting ? 'Propagating Handshake...' : 'Initialize SMTP Dispatch'}
                     </Button>

                     <div className="flex flex-wrap items-center justify-center gap-6 pt-4 border-t border-white/5">
                        <div className="flex items-center gap-2">
                           <ShieldCheck className="w-4 h-4 text-green-500" />
                           <span className="text-[9px] font-mono font-bold text-muted-foreground uppercase tracking-widest">Gmail Node Secured</span>
                        </div>
                        <div className="flex items-center gap-2">
                           <Globe className="w-4 h-4 text-primary" />
                           <span className="text-[9px] font-mono font-bold text-muted-foreground uppercase tracking-widest">Planetary Propagation</span>
                        </div>
                     </div>
                  </form>
               </div>
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function SupportFeature({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) {
  return (
    <div className="flex gap-6 items-start group">
       <div className="p-4 rounded-2xl bg-secondary/30 border border-white/5 transition-all duration-500 group-hover:scale-110 group-hover:border-primary/50 shadow-xl">
          <Icon className="w-6 h-6 text-primary" />
       </div>
       <div className="space-y-1">
          <h4 className="text-lg md:text-xl font-headline font-bold text-white tracking-tight uppercase">{title}</h4>
          <p className="text-xs md:text-sm text-muted-foreground font-light">{desc}</p>
       </div>
    </div>
  );
}
