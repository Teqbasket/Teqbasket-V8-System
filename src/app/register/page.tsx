'use client';

import { useState } from 'react';
import { useFirestore, useAuth } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck, Loader2, Cpu, Zap, ArrowRight, Mail, User } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: ''
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !auth) return;

    setLoading(true);
    try {
      // 1. Create Customer Node in Firestore (Unauthenticated)
      const customerData = {
        ...formData,
        status: 'Lead',
        portalActivated: false,
        source: 'Public_Register',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      await addDoc(collection(db, 'customers'), customerData);
      
      // 2. Trigger Identity Handshake (Google Auth)
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      
      toast({
        title: "Identity Initialized",
        description: "Your node has been registered in the V8 Mesh. Welcome.",
      });
      
      router.push('/portal');
    } catch (error: any) {
      toast({
        title: "Handshake Failed",
        description: error.message || "The mesh rejected your registration request.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 flex items-center justify-center p-6 pt-32 pb-24 relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.02] blur-[150px] pointer-events-none" />
        
        <div className="max-w-xl w-full relative z-10">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/10 border border-primary/20 rounded-full mb-6">
              <Zap className="w-4 h-4 text-primary animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">Identity Node Initialization</span>
            </div>
            <h1 className="text-4xl lg:text-6xl font-editorial tracking-tighter uppercase mb-4">Join the <span className="text-primary">Mesh</span></h1>
            <p className="text-muted-foreground text-lg font-light leading-relaxed">
              Establish your professional profile to access custom project orchestration and elite technical kernels.
            </p>
          </div>

          <Card className="bg-secondary/10 border-white/10 backdrop-blur-3xl rounded-[2.5rem] shadow-2xl overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
            <CardHeader className="pt-10 px-10">
              <CardTitle className="text-2xl flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-xl border border-primary/20">
                  <ShieldCheck className="w-6 h-6 text-primary" />
                </div>
                Portal Registration
              </CardTitle>
              <CardDescription className="text-sm uppercase tracking-widest font-bold opacity-60">Initializing secure handshake</CardDescription>
            </CardHeader>
            <CardContent className="p-10">
              <form onSubmit={handleRegister} className="space-y-6">
                <div className="grid gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest flex items-center gap-2">
                      <User className="w-3 h-3" /> Professional Identity
                    </Label>
                    <Input 
                      placeholder="e.g. Alexander Vance" 
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required
                      className="h-12 bg-background/50 border-white/5 rounded-xl px-4"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest flex items-center gap-2">
                      <Mail className="w-3 h-3" /> Neural Inbox
                    </Label>
                    <Input 
                      type="email"
                      placeholder="alexander@enterprise-v8.io" 
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      required
                      className="h-12 bg-background/50 border-white/5 rounded-xl px-4"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest flex items-center gap-2">
                      <Cpu className="w-3 h-3" /> Enterprise Cluster
                    </Label>
                    <Input 
                      placeholder="Company (Optional)" 
                      value={formData.company}
                      onChange={(e) => setFormData({...formData, company: e.target.value})}
                      className="h-12 bg-background/50 border-white/5 rounded-xl px-4"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <Button 
                    type="submit" 
                    disabled={loading}
                    className="w-full h-16 bg-primary hover:bg-accent text-white font-bold rounded-2xl text-lg gap-3 shadow-xl shadow-primary/20 transition-all active:scale-95 uppercase tracking-[0.2em]"
                  >
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Zap className="w-6 h-6" />}
                    {loading ? 'Initializing...' : 'Authorize Identity'}
                  </Button>
                </div>

                <div className="text-center pt-4">
                   <p className="text-xs text-muted-foreground">
                     Already have a node? <Link href="/" className="text-primary font-bold hover:underline">Access Terminal</Link>
                   </p>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="mt-8 p-6 bg-secondary/5 border border-white/5 rounded-2xl flex items-start gap-4">
             <div className="p-2 bg-primary/10 rounded-lg">
                <ShieldCheck className="w-4 h-4 text-primary" />
             </div>
             <p className="text-[10px] md:text-xs text-muted-foreground leading-relaxed uppercase tracking-widest font-medium">
               Registration establishes a persistent identity node in our global mesh, allowing for secure project propagation and technical auditing.
             </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}