
'use client';

import { useState, useEffect } from 'react';
import { useFirestore, useUser } from '@/firebase';
import { doc, setDoc, collection, addDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { 
  Cpu, 
  Database, 
  Palette, 
  ShieldCheck, 
  Zap, 
  Loader2, 
  CheckCircle2, 
  ArrowRight,
  Globe,
  Terminal,
  Layers
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

const SAMPLE_INDUSTRIES = [
  { name: "Healthcare", challenge: "Biometric Data Privacy Kernels", icon: "Activity", priority: 1, status: "Active" },
  { name: "Fintech", challenge: "High-Frequency Transaction Nodes", icon: "DollarSign", priority: 2, status: "Active" },
  { name: "Logistics", challenge: "Autonomous Route Propagation", icon: "Truck", priority: 3, status: "Active" },
  { name: "E-commerce", challenge: "Dynamic Inventory Synapse", icon: "ShoppingBag", priority: 4, status: "Active" },
  { name: "Education", challenge: "Adaptive Learning Neural Nodes", icon: "GraduationCap", priority: 5, status: "Active" },
];

export default function InstallPage() {
  const db = useFirestore();
  const { user } = useUser();
  const router = useRouter();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const [config, setFormData] = useState({
    siteTitle: "Teqbasket Solutions",
    primaryColor: "216 100% 50%",
    accentColor: "190 100% 50%",
    adminEmail: user?.email || ""
  });

  useEffect(() => {
    if (user) {
      setFormData(prev => ({ ...prev, adminEmail: user.email || "" }));
    }
  }, [user]);

  const runDatabaseSync = async () => {
    if (!db) return;
    setLoading(true);
    setProgress(10);

    try {
      // 1. Seed Core Services
      const services = [
        { title: "V8 Cloud Mesh", description: "High-performance serverless architecture.", icon: "Cloud", color: "text-blue-500", category: "Cloud Solutions", status: "Active", priority: 1, isFeatured: true },
        { title: "AI Neural Kernels", description: "Integrated LLM logic for edge nodes.", icon: "Code", color: "text-accent", category: "AI & Data Science", status: "Active", priority: 2, isFeatured: true }
      ];
      for (const s of services) {
        await addDoc(collection(db, 'services'), { ...s, createdAt: serverTimestamp() });
      }
      setProgress(40);

      // 2. Seed Industry Kernels
      for (const ind of SAMPLE_INDUSTRIES) {
        await addDoc(collection(db, 'industries'), { ...ind, createdAt: serverTimestamp() });
      }
      setProgress(70);

      // 3. Seed Initial Marketplace Asset
      await addDoc(collection(db, 'marketplace'), {
        name: "V8 Interface Kernel",
        price: "$149",
        category: "UI Kits",
        status: "Live",
        rating: 5,
        sales: 120,
        isFeatured: true,
        developer: "Teqbasket Core",
        createdAt: serverTimestamp()
      });
      
      setProgress(100);
      setTimeout(() => {
        setStep(2);
        setLoading(false);
      }, 800);
      
    } catch (e) {
      toast({ title: "Infrastructure Sync Failed", variant: "destructive" });
      setLoading(false);
    }
  };

  const finalizeInstallation = async () => {
    if (!db) return;
    setLoading(true);

    try {
      // 1. Save Site Design
      await setDoc(doc(db, "settings", "design"), {
        siteTitle: config.siteTitle,
        primaryColor: config.primaryColor,
        accentColor: config.accentColor,
        borderRadius: "md",
        updatedAt: serverTimestamp(),
        installed: true
      });

      // 2. Save Initial Homepage Content
      await setDoc(doc(db, "settings", "homepage"), {
        heroTitle: "Architect",
        heroTitleAccent: "Digital Flow",
        heroSubtitle: "Welcome to your newly deployed V8 ecosystem.",
        updatedAt: serverTimestamp()
      });

      toast({ title: "Installation Complete", description: "Global propagation successful." });
      router.push('/admin');
    } catch (e) {
      toast({ title: "Finalization Failed", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050608] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/5 blur-[150px] rounded-full pointer-events-none" />
      
      <div className="max-w-xl w-full relative z-10">
        <div className="flex flex-col items-center mb-12">
          <div className="p-4 bg-primary rounded-2xl shadow-2xl shadow-primary/20 mb-6">
            <Cpu className="w-12 h-12 text-white animate-pulse" />
          </div>
          <h1 className="text-4xl font-headline font-bold tracking-tighter uppercase">
            Installation <span className="text-primary">Protocol</span>
          </h1>
          <p className="text-muted-foreground text-xs font-mono uppercase tracking-[0.3em] mt-2">Version 1.0.0 Stable_Build</p>
        </div>

        {step === 1 && (
          <Card className="bg-secondary/10 border-white/10 backdrop-blur-xl rounded-[2rem] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
            <CardHeader className="text-center pt-10">
              <div className="mx-auto w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                <Database className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Phase 1: Infrastructure Sync</CardTitle>
              <CardDescription>Establishing connection to the global mesh and seeding initial industry kernels.</CardDescription>
            </CardHeader>
            <CardContent className="p-10 space-y-8">
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-mono font-bold uppercase text-muted-foreground">
                  <span>Synchronizing Node Layers...</span>
                  <span>{progress}%</span>
                </div>
                <Progress value={progress} className="h-1.5 bg-white/5" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-background/40 border border-white/5 rounded-2xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Layers className="w-3 h-3 text-accent" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Mesh Count</span>
                  </div>
                  <p className="text-xl font-headline font-bold">24 Nodes</p>
                </div>
                <div className="p-4 bg-background/40 border border-white/5 rounded-2xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-3 h-3 text-primary" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Throughput</span>
                  </div>
                  <p className="text-xl font-headline font-bold">Optimal</p>
                </div>
              </div>

              <Button 
                onClick={runDatabaseSync} 
                disabled={loading}
                className="w-full h-16 bg-primary hover:bg-accent text-lg font-bold rounded-2xl gap-3 transition-all shadow-xl shadow-primary/20"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Zap className="w-6 h-6" />}
                {loading ? "Establishing Mesh..." : "Initialize Database Mesh"}
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card className="bg-secondary/10 border-white/10 backdrop-blur-xl rounded-[2rem] overflow-hidden animate-in fade-in slide-in-from-right-4 duration-500">
            <CardHeader className="text-center pt-10">
              <div className="mx-auto w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center mb-4">
                <Palette className="w-6 h-6 text-accent" />
              </div>
              <CardTitle className="text-2xl">Phase 2: Visual DNA</CardTitle>
              <CardDescription>Customize your platform's signature technical appearance.</CardDescription>
            </CardHeader>
            <CardContent className="p-10 space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Platform Identity</Label>
                  <Input 
                    value={config.siteTitle} 
                    onChange={e => setFormData({...config, siteTitle: e.target.value})}
                    placeholder="e.g. Teqbasket Solutions"
                    className="h-12 bg-background/50 border-white/5"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground">Primary (HSL)</Label>
                    <Input 
                      value={config.primaryColor} 
                      onChange={e => setFormData({...config, primaryColor: e.target.value})}
                      className="h-12 bg-background/50 border-white/5 font-mono text-xs"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground">Accent (HSL)</Label>
                    <Input 
                      value={config.accentColor} 
                      onChange={e => setFormData({...config, accentColor: e.target.value})}
                      className="h-12 bg-background/50 border-white/5 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl flex items-start gap-4">
                <Terminal className="w-5 h-5 text-primary shrink-0 mt-1" />
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  These values will be injected as CSS variables into the global runtime, instantly updating the entire V8 interface mesh.
                </p>
              </div>

              <Button 
                onClick={() => setStep(3)} 
                className="w-full h-16 bg-primary hover:bg-accent text-lg font-bold rounded-2xl gap-3 transition-all"
              >
                Continue to Finalization <ArrowRight className="w-6 h-6" />
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card className="bg-secondary/10 border-white/10 backdrop-blur-xl rounded-[2rem] overflow-hidden animate-in fade-in zoom-in-95 duration-500">
            <CardHeader className="text-center pt-10">
              <div className="mx-auto w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="w-10 h-10 text-green-500" />
              </div>
              <CardTitle className="text-2xl">Final Handshake</CardTitle>
              <CardDescription>Ready to launch the planetary edge nodes.</CardDescription>
            </CardHeader>
            <CardContent className="p-10 space-y-8">
              <div className="bg-background/40 border border-white/5 rounded-2xl p-6 space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-white/5">
                  <span className="text-xs text-muted-foreground">Admin Identity</span>
                  <span className="text-xs font-mono font-bold">{config.adminEmail || "Guest Session"}</span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-white/5">
                  <span className="text-xs text-muted-foreground">Site Title</span>
                  <span className="text-xs font-bold">{config.siteTitle}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Zero-Trust Audit</span>
                  <span className="text-xs font-mono text-green-500 font-bold uppercase">VERIFIED</span>
                </div>
              </div>

              <Button 
                onClick={finalizeInstallation} 
                disabled={loading}
                className="w-full h-16 bg-primary hover:bg-accent text-lg font-bold rounded-2xl gap-3 shadow-2xl shadow-primary/30"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <ShieldCheck className="w-6 h-6" />}
                {loading ? "Propagating Changes..." : "Launch Platform v1.0"}
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="mt-8 flex justify-center gap-4">
          {[1, 2, 3].map(i => (
            <div 
              key={i} 
              className={`h-1.5 w-8 rounded-full transition-all duration-500 ${step === i ? 'bg-primary' : 'bg-white/5'}`} 
            />
          ))}
        </div>
      </div>
    </div>
  );
}
