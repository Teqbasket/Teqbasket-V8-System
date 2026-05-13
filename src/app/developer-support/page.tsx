'use client';

import { useState } from 'react';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  Code, 
  Terminal, 
  Cpu, 
  ShieldCheck, 
  Globe, 
  Zap, 
  Loader2, 
  CheckCircle2, 
  MessageSquare,
  ArrowRight,
  BookOpen,
  Layers,
  FileCode,
  Network
} from "lucide-react";
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { sendDeveloperSupportEmail } from '@/ai/flows/send-developer-support-email-flow';
import { toast } from "@/hooks/use-toast";
import Link from 'next/link';

export default function DeveloperSupport() {
  const db = useFirestore();
  const [loading, setLoading] = useState(false);
  const [success, setSetSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: 'API_INTEGRATION',
    environment: 'PRODUCTION',
    region: 'NORTH_AMERICA',
    subject: '',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    setLoading(true);
    try {
      // 1. Data Ingestion Mesh
      await addDoc(collection(db, 'developer_support'), {
        ...formData,
        status: 'New',
        createdAt: serverTimestamp()
      });

      // 2. SMTP Propagation
      await sendDeveloperSupportEmail({
        devName: formData.name,
        devEmail: formData.email,
        category: formData.category,
        environment: formData.environment,
        region: formData.region,
        subject: formData.subject,
        message: formData.message
      });

      setSetSuccess(true);
      toast({ title: "Handshake Established", description: "Your support packet has been propagated to the engineering cluster." });
    } catch (error) {
      toast({ title: "Propagation Failed", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050608] text-white selection:bg-primary/30">
      <Navbar />
      
      <main className="pt-24 pb-20 px-6">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Hero Header */}
          <div className="flex flex-col items-center text-center space-y-4 max-w-3xl mx-auto">
            <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20 animate-pulse">
               <Cpu className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl md:text-6xl font-headline font-bold uppercase tracking-tighter">Developer <span className="text-primary">Support</span></h1>
            <p className="text-muted-foreground text-sm md:text-lg font-light leading-relaxed">
              Initialize a high-precision technical handshake with our lead architectural cluster. 
              Average synchronization time: 2.4 Earth hours.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Documentation Mesh */}
            <div className="lg:col-span-7 space-y-8">
               <div className="grid sm:grid-cols-2 gap-4">
                  <SupportResourceCard 
                    icon={BookOpen} 
                    title="API Documentation" 
                    desc="Complete reference for V8 Mesh endpoints and authentication protocols."
                    href="/docs/api"
                  />
                  <SupportResourceCard 
                    icon={Layers} 
                    title="Integration Guides" 
                    desc="Step-by-step blueprints for syncing your stack with our ecosystem."
                    href="/docs/guides"
                  />
                  <SupportResourceCard 
                    icon={FileCode} 
                    title="SDK Registry" 
                    desc="Download high-performance kernels for Node.js, Python, and Rust."
                    href="/docs/sdks"
                  />
                  <SupportResourceCard 
                    icon={Network} 
                    title="System Status" 
                    desc="Real-time telemetry of planetary edge node health."
                    href="/status"
                  />
               </div>

               <Card className="bg-secondary/10 border-white/5 overflow-hidden rounded-[2rem]">
                  <CardHeader className="bg-secondary/20 p-8 border-b border-white/5">
                     <CardTitle className="text-xl flex items-center gap-3"><Terminal className="w-5 h-5 text-primary" /> Integration Protocols</CardTitle>
                     <CardDescription className="text-xs uppercase tracking-widest font-bold opacity-60">Quick Sync Snippets</CardDescription>
                  </CardHeader>
                  <CardContent className="p-8 space-y-6">
                     <div className="space-y-4">
                        <p className="text-xs font-bold uppercase text-primary tracking-widest">1. Initialize Handshake (v8-client)</p>
                        <div className="bg-black/50 p-6 rounded-xl border border-white/5 font-mono text-sm leading-relaxed overflow-x-auto">
                           <span className="text-purple-400">const</span> mesh = <span className="text-purple-400">await</span> V8.connect({'{'}<br/>
                           &nbsp;&nbsp;apiKey: <span className="text-green-400">'YOUR_NODE_KEY'</span>,<br/>
                           &nbsp;&nbsp;region: <span className="text-green-400">'GLOBAL_EDGE'</span><br/>
                           {'}'});
                        </div>
                     </div>
                     <div className="pt-4 border-t border-white/5">
                        <Button variant="link" className="p-0 h-auto text-xs uppercase font-bold text-primary group">
                          View full integration blueprint <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                        </Button>
                     </div>
                  </CardContent>
               </Card>
            </div>

            {/* Ingestion Form */}
            <div className="lg:col-span-5">
              <Card className="bg-secondary/10 border-white/5 backdrop-blur-xl shadow-2xl rounded-[2.5rem] sticky top-28">
                <CardHeader className="p-8 text-center border-b border-white/5 bg-secondary/20">
                  <CardTitle className="text-2xl uppercase tracking-tighter">Support Ingress</CardTitle>
                  <CardDescription className="text-[10px] uppercase font-bold tracking-widest opacity-60">Architectural Triage Terminal</CardDescription>
                </CardHeader>
                <CardContent className="p-8">
                  {success ? (
                    <div className="py-20 flex flex-col items-center text-center space-y-6 animate-in fade-in zoom-in duration-500">
                      <div className="w-20 h-20 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center">
                        <CheckCircle2 className="w-10 h-10 text-green-500" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-2xl font-bold uppercase tracking-tight">Handshake Verified</h3>
                        <p className="text-muted-foreground text-sm font-light">Your packet is now in queue for engineering triage.</p>
                      </div>
                      <Button onClick={() => setSetSuccess(false)} variant="outline" className="rounded-full px-8">Initialize New Sync</Button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">Identity & Neural Inbox</Label>
                        <div className="grid grid-cols-2 gap-3">
                           <Input 
                            placeholder="Name" 
                            required 
                            className="bg-secondary/20 border-white/5 h-12"
                            value={formData.name}
                            onChange={e => setFormData({...formData, name: e.target.value})}
                          />
                           <Input 
                            type="email" 
                            placeholder="Email" 
                            required 
                            className="bg-secondary/20 border-white/5 h-12"
                            value={formData.email}
                            onChange={e => setFormData({...formData, email: e.target.value})}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">Category</Label>
                          <Select value={formData.category} onValueChange={v => setFormData({...formData, category: v})}>
                            <SelectTrigger className="bg-secondary/20 border-white/5 h-12"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="API_INTEGRATION">API Sync</SelectItem>
                              <SelectItem value="SECURITY_PROTOCOL">Security</SelectItem>
                              <SelectItem value="CLOUD_MESH">Cloud Mesh</SelectItem>
                              <SelectItem value="BILLING_SYNC">Billing</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">Node Region</Label>
                          <Select value={formData.region} onValueChange={v => setFormData({...formData, region: v})}>
                            <SelectTrigger className="bg-secondary/20 border-white/5 h-12"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="NORTH_AMERICA">North America</SelectItem>
                              <SelectItem value="EUROPE">Europe</SelectItem>
                              <SelectItem value="ASIA_PACIFIC">Asia Pacific</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">Payload Topic</Label>
                        <Input 
                          placeholder="e.g. Socket Handshake Latency Spike" 
                          required 
                          className="bg-secondary/20 border-white/5 h-12"
                          value={formData.subject}
                          onChange={e => setFormData({...formData, subject: e.target.value})}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">Technical Brief</Label>
                        <Textarea 
                          placeholder="Describe the technical friction or integration challenge..." 
                          required 
                          rows={4} 
                          className="bg-secondary/20 border-white/5 resize-none p-4"
                          value={formData.message}
                          onChange={e => setFormData({...formData, message: e.target.value})}
                        />
                      </div>

                      <Button type="submit" disabled={loading} className="w-full h-14 bg-primary hover:bg-accent font-bold uppercase tracking-widest text-lg transition-all active:scale-95 shadow-xl shadow-primary/20">
                        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Zap className="w-5 h-5 mr-2" />}
                        {loading ? 'Propagating...' : 'Initialize Triage'}
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function SupportResourceCard({ icon: Icon, title, desc, href }: any) {
  return (
    <Link href={href} className="group block">
      <Card className="bg-secondary/10 border-white/5 h-full hover:bg-primary/[0.03] hover:border-primary/30 transition-all duration-500 rounded-3xl p-6 relative overflow-hidden">
         <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 group-hover:scale-125 transition-all duration-700">
            <Icon className="w-16 h-16" />
         </div>
         <div className="flex flex-col gap-4 relative z-10">
            <div className="p-3 bg-background rounded-2xl border border-white/10 w-fit group-hover:scale-110 group-hover:border-primary/50 transition-all">
               <Icon className="w-5 h-5 text-primary" />
            </div>
            <div className="space-y-1">
               <h3 className="font-bold text-lg">{title}</h3>
               <p className="text-xs text-muted-foreground leading-relaxed font-light">{desc}</p>
            </div>
            <div className="pt-2">
               <span className="text-[10px] uppercase font-bold text-primary tracking-widest flex items-center gap-2">
                 Explore Node <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
               </span>
            </div>
         </div>
      </Card>
    </Link>
  );
}
