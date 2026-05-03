'use client';

import { useState, useMemo, useEffect } from 'react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { collection, addDoc, serverTimestamp, doc } from 'firebase/firestore';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Send, 
  MapPin, 
  Phone, 
  Mail, 
  Zap, 
  Terminal, 
  Cpu, 
  Loader2, 
  ShieldCheck, 
  Activity,
  Globe,
  Twitter,
  Linkedin,
  Github
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import Link from 'next/link';
import { cn } from "@/lib/utils";

const DEFAULT_CONTACT = {
  heroTitle: "Neural",
  heroAccent: "Handshake",
  heroSubtitle: "Initialize a high-bandwidth communication node with our architectural team to explore your next high-performance ecosystem.",
  address: "123 Tech Avenue, Silicon Valley, CA",
  phone: "+1 (555) 000-1234",
  email: "hello@teqbasket.com",
  socialTwitter: "https://twitter.com/teqbasket",
  socialLinkedin: "https://linkedin.com/company/teqbasket",
  socialGithub: "https://github.com/teqbasket"
};

export default function ContactPage() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "contact") : null, [db]);
  const { data: remoteData } = useDoc(settingsRef);
  
  const [content, setContent] = useState(DEFAULT_CONTACT);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  useEffect(() => {
    if (remoteData) {
      setContent(prev => ({ ...prev, ...remoteData }));
    }
  }, [remoteData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'contact_inquiries'), {
        ...formData,
        status: 'New',
        createdAt: serverTimestamp()
      });
      toast({
        title: "Node Established",
        description: "Your communication packet has been successfully propagated to our architects.",
      });
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (e) {
      toast({
        title: "Handshake Failed",
        description: "The V8 mesh rejected the transmission. Check your connection nodes.",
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
            
            {/* Left Node: Branding & Info */}
            <div className="lg:col-span-5 space-y-12 md:space-y-16 lg:sticky lg:top-40">
               <div>
                  <div className="flex items-center gap-3 text-primary mb-6">
                    <Terminal className="w-5 h-5 sm:w-6 sm:h-6" />
                    <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Communication Gateway v8.4</span>
                  </div>
                  <h1 className="text-5xl md:text-7xl lg:text-[7rem] font-editorial tracking-tighter uppercase mb-6 leading-[0.9]">
                    {content.heroTitle} <span className="text-primary">{content.heroAccent}</span>
                  </h1>
                  <p className="text-sm sm:text-lg lg:text-xl text-muted-foreground leading-relaxed font-light max-w-md">
                    {content.heroSubtitle}
                  </p>
               </div>

               <div className="space-y-8">
                  <ContactInfoItem 
                    icon={MapPin} 
                    label="Headquarters Node" 
                    value={content.address} 
                    color="text-primary" 
                  />
                  <ContactInfoItem 
                    icon={Phone} 
                    label="Secure Voice Line" 
                    value={content.phone} 
                    color="text-accent" 
                  />
                  <ContactInfoItem 
                    icon={Mail} 
                    label="Neural Inbox" 
                    value={content.email} 
                    color="text-green-500" 
                  />
               </div>

               <div className="flex gap-4 pt-4">
                  <SocialNode icon={Twitter} url={content.socialTwitter} />
                  <SocialNode icon={Linkedin} url={content.socialLinkedin} />
                  <SocialNode icon={Github} url={content.socialGithub} />
               </div>

               <div className="p-8 bg-secondary/10 border border-white/5 rounded-[2rem] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                    <Activity className="w-12 h-12 text-primary" />
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground mb-3">Network Latency</p>
                  <div className="flex items-baseline gap-2">
                     <span className="text-4xl font-editorial text-white">14</span>
                     <span className="text-xs font-mono font-bold text-primary">MS / EARTH_SYNC</span>
                  </div>
               </div>
            </div>

            {/* Right Node: Ingestion Terminal */}
            <div className="lg:col-span-7">
               <Card className="bg-secondary/10 border-white/5 p-8 md:p-12 lg:p-16 rounded-[2.5rem] md:rounded-[4rem] backdrop-blur-3xl shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] to-transparent pointer-events-none" />
                  
                  <div className="relative z-10 space-y-10 md:space-y-12">
                     <div className="flex items-center justify-between">
                        <div className="space-y-1">
                           <h2 className="text-2xl md:text-4xl font-headline font-bold uppercase tracking-tight">Initialization <span className="text-primary">Terminal</span></h2>
                           <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Mapping Neural Pathways</p>
                        </div>
                        <div className="p-4 bg-background rounded-2xl border border-white/5">
                           <Cpu className="w-8 h-8 text-primary animate-pulse" />
                        </div>
                     </div>

                     <form onSubmit={handleSubmit} className="space-y-8 md:space-y-10">
                        <div className="grid md:grid-cols-2 gap-8">
                           <div className="space-y-3">
                              <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Identity_Node</Label>
                              <Input 
                                placeholder="e.g. Alexander Vance"
                                value={formData.name}
                                onChange={e => setFormData({...formData, name: e.target.value})}
                                required
                                className="h-14 bg-background/50 border-white/10 rounded-2xl focus:ring-primary focus:border-primary px-6"
                              />
                           </div>
                           <div className="space-y-3">
                              <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Neural_Inbox_ID</Label>
                              <Input 
                                type="email"
                                placeholder="e.g. alexander@enterprise-v8.io"
                                value={formData.email}
                                onChange={e => setFormData({...formData, email: e.target.value})}
                                required
                                className="h-14 bg-background/50 border-white/10 rounded-2xl focus:ring-primary focus:border-primary px-6"
                              />
                           </div>
                        </div>

                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Communication_Topic</Label>
                           <Input 
                             placeholder="Architectural Synergy / Project Inquiry"
                             value={formData.subject}
                             onChange={e => setFormData({...formData, subject: e.target.value})}
                             className="h-14 bg-background/50 border-white/10 rounded-2xl focus:ring-primary focus:border-primary px-6"
                           />
                        </div>

                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Neural_Packet_Content</Label>
                           <Textarea 
                             placeholder="Describe the technical challenges or ecosystem architectural requirements..."
                             value={formData.message}
                             onChange={e => setFormData({...formData, message: e.target.value})}
                             required
                             rows={6}
                             className="bg-background/50 border-white/10 rounded-2xl focus:ring-primary focus:border-primary px-6 py-4 resize-none leading-relaxed"
                           />
                        </div>

                        <div className="pt-6 md:pt-10">
                           <Button 
                             type="submit" 
                             disabled={submitting}
                             className="w-full h-16 md:h-24 bg-primary hover:bg-accent text-white font-bold rounded-2xl md:rounded-3xl text-lg md:text-2xl gap-4 shadow-2xl shadow-primary/30 transition-all active:scale-95 uppercase tracking-[0.2em]"
                           >
                             {submitting ? <Loader2 className="w-8 h-8 animate-spin" /> : <Send className="w-8 h-8" />}
                             {submitting ? 'Propagating Node...' : 'Initialize Ingestion'}
                           </Button>
                        </div>

                        <div className="flex items-center justify-center gap-6 pt-4">
                           <div className="flex items-center gap-2">
                              <ShieldCheck className="w-4 h-4 text-green-500" />
                              <span className="text-[9px] font-mono font-bold text-muted-foreground uppercase tracking-widest">Zero-Trust Secured</span>
                           </div>
                           <div className="flex items-center gap-2">
                              <Globe className="w-4 h-4 text-primary" />
                              <span className="text-[9px] font-mono font-bold text-muted-foreground uppercase tracking-widest">Planetary propagation</span>
                           </div>
                        </div>
                     </form>
                  </div>
                  
                  <div className="absolute inset-0 pointer-events-none holographic-shimmer opacity-0 group-hover:opacity-10 transition-opacity" />
               </Card>

               <div className="mt-8 p-8 bg-primary/5 border border-primary/10 rounded-[2.5rem] flex items-start gap-6">
                  <div className="p-3 bg-primary/10 rounded-xl">
                    <Zap className="w-6 h-6 text-primary fill-current" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold uppercase tracking-tight">Response Protocol</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      All communication packets are prioritized via the TEQ Assistant and routed to a lead architect. Typical synchronization delay is T-MINUS 12-24 Earth hours.
                    </p>
                  </div>
               </div>
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function ContactInfoItem({ icon: Icon, label, value, color }: { icon: any, label: string, value: string, color: string }) {
  return (
    <div className="flex gap-6 items-start group">
       <div className={cn("p-4 rounded-2xl bg-secondary/30 border border-white/5 transition-all duration-500 group-hover:scale-110 group-hover:border-primary/50 shadow-xl", color)}>
          <Icon className="w-6 h-6" />
       </div>
       <div className="space-y-1">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">{label}</p>
          <p className="text-lg md:text-xl font-headline font-bold text-white tracking-tight">{value}</p>
       </div>
    </div>
  );
}

function SocialNode({ icon: Icon, url }: { icon: any, url: string }) {
  return (
    <Link href={url} target="_blank">
      <div className="p-4 rounded-2xl bg-secondary/10 border border-white/5 text-muted-foreground hover:text-primary hover:border-primary/30 transition-all duration-500 hover:-translate-y-1">
        <Icon className="w-5 h-5" />
      </div>
    </Link>
  );
}
