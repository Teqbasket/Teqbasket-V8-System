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
  Network,
  Share2,
  Database,
  ChevronRight
} from "lucide-react";
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { sendDeveloperSupportEmail } from '@/ai/flows/send-developer-support-email-flow';
import { toast } from "@/hooks/use-toast";
import Link from 'next/link';
import { cn } from "@/lib/utils";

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
      await addDoc(collection(db, 'developer_support'), {
        ...formData,
        status: 'New',
        createdAt: serverTimestamp()
      });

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
      toast({ title: "Handshake Established", description: "Your support packet has been propagated." });
    } catch (error) {
      toast({ title: "Propagation Failed", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      <Navbar />
      
      <main className="pt-24 pb-20 px-6">
        <div className="max-w-7xl auto space-y-12">
          <div className="flex flex-col items-center text-center space-y-4 max-w-3xl mx-auto">
            <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20 animate-pulse">
               <Cpu className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-headline font-bold uppercase tracking-tighter">Developer <span className="text-primary">Support</span></h1>
            <p className="text-muted-foreground text-sm md:text-lg font-light leading-relaxed">
              Initialize a high-precision technical handshake or synchronize your external project with our V8 Registry API.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-8">
               <div className="grid sm:grid-cols-2 gap-4">
                  <SupportResourceCard icon={BookOpen} title="API Documentation" desc="Complete reference for V8 Mesh endpoints." href="/docs/api" />
                  <SupportResourceCard icon={Globe} title="External API Mesh" desc="Connect another website to this system's registry." href="/api/v8/registry" />
                  <SupportResourceCard icon={Layers} title="Integration Guides" desc="Blueprints for syncing your stack." href="/docs/guides" />
                  <SupportResourceCard icon={Network} title="System Status" desc="Real-time node health telemetry." href="/status" />
               </div>

               <Card className="bg-secondary/10 border-border overflow-hidden rounded-[2rem] shadow-2xl">
                  <CardHeader className="bg-secondary/20 p-8 border-b border-border">
                     <CardTitle className="text-xl flex items-center gap-3"><Share2 className="w-5 h-5 text-accent" /> External Sync Protocol</CardTitle>
                     <CardDescription className="text-[10px] uppercase font-bold tracking-widest opacity-60">Cross-Website Connection Node</CardDescription>
                  </CardHeader>
                  <CardContent className="p-8 space-y-6">
                     <div className="space-y-4">
                        <p className="text-xs font-bold uppercase text-primary tracking-widest">Consume Mesh Registry (External Website)</p>
                        <div className="bg-black/5 p-6 rounded-xl border border-border font-mono text-[11px] leading-relaxed overflow-x-auto text-primary/80">
                           <span className="text-muted-foreground">// 1. Initialize Sync Call</span><br/>
                           <span className="text-blue-600 dark:text-purple-400">const</span> {"{ registry }"} = <span className="text-blue-600 dark:text-purple-400">await</span> ( <span className="text-blue-600 dark:text-purple-400">await</span> fetch(<span className="text-green-600 dark:text-green-400">'https://teqbasket.com/api/v8/registry'</span>) ).json();<br/><br/>
                           <span className="text-muted-foreground">// 2. Hydrate External UI</span><br/>
                           registry.services.<span className="text-yellow-600 dark:text-yellow-400">map</span>(node =&gt; {"{"}<br/>
                           &nbsp;&nbsp;console.<span className="text-yellow-600 dark:text-yellow-400">log</span>(<span className="text-green-600 dark:text-green-400">'Injected Capability:'</span>, node.title);<br/>
                           {"}"});
                        </div>
                     </div>
                     <div className="p-6 bg-accent/5 border border-accent/20 rounded-xl flex items-start gap-4">
                        <Database className="w-5 h-5 text-accent shrink-0" />
                        <div className="space-y-2">
                           <p className="text-xs text-muted-foreground leading-relaxed italic">
                             "The V8 Gateway supports absolute cross-origin propagation, allowing you to build an entire ecosystem around our centralized core registry."
                           </p>
                           <Link href="/docs/guides" className="text-[10px] font-bold text-accent uppercase tracking-widest hover:underline flex items-center gap-2">
                              Explore Installation Guides <ChevronRight className="w-3 h-3" />
                           </Link>
                        </div>
                     </div>
                  </CardContent>
               </Card>
            </div>

            <div className="lg:col-span-5">
              <Card className="bg-secondary/10 border-border backdrop-blur-xl shadow-2xl rounded-[2.5rem] sticky top-28">
                <CardHeader className="p-8 text-center border-b border-border bg-secondary/20">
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
                           <Input placeholder="Name" required className="bg-background border-border h-12" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                           <Input type="email" placeholder="Email" required className="bg-background border-border h-12" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">Category</Label>
                          <Select value={formData.category} onValueChange={v => setFormData({...formData, category: v})}>
                            <SelectTrigger className="bg-background border-border h-12"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="API_INTEGRATION">API Sync</SelectItem>
                              <SelectItem value="SECURITY_PROTOCOL">Security</SelectItem>
                              <SelectItem value="CLOUD_MESH">Cloud Mesh</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">Node Region</Label>
                          <Select value={formData.region} onValueChange={v => setFormData({...formData, region: v})}>
                            <SelectTrigger className="bg-background border-border h-12"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="NORTH_AMERICA">North America</SelectItem>
                              <SelectItem value="EUROPE">Europe</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">Payload Topic</Label>
                        <Input placeholder="e.g. Socket Handshake Latency Spike" required className="bg-background border-border h-12" value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">Technical Brief</Label>
                        <Textarea placeholder="Describe the challenge..." required rows={4} className="bg-background border-border resize-none p-4" value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} />
                      </div>
                      <Button type="submit" disabled={loading} className="w-full h-14 bg-primary hover:bg-accent text-primary-foreground font-bold uppercase tracking-widest text-lg transition-all shadow-xl">
                        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Zap className="w-5 h-5 mr-2" />}
                        Initialize Triage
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
      <Card className="bg-secondary/10 border-border h-full hover:bg-primary/[0.03] hover:border-primary/30 transition-all duration-500 rounded-3xl p-6 relative overflow-hidden">
         <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 group-hover:scale-125 transition-all duration-700">
            <Icon className="w-16 h-16" />
         </div>
         <div className="flex flex-col gap-4 relative z-10">
            <div className="p-3 bg-background rounded-2xl border border-border w-fit group-hover:scale-110 group-hover:border-primary/50 transition-all">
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
