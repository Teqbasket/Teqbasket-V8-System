'use client';

import { useState, useEffect } from 'react';
import { useFirestore, useUser, useAuth } from '@/firebase';
import { doc, setDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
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
  Layers,
  AlertCircle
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
  const auth = useAuth();
  const { user, loading: userLoading } = useUser();
  const router = useRouter();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const [config, setFormData] = useState({
    siteTitle: "Teqbasket Solutions",
    primaryColor: "216 100% 50%",
    accentColor: "190 100% 50%",
    adminEmail: ""
  });

  useEffect(() => {
    if (user) {
      setFormData(prev => ({ ...prev, adminEmail: user.email || "" }));
    }
  }, [user]);

  const handleSignIn = async () => {
    if (!auth) {
      toast({ title: "Auth Link Failed", description: "Firebase Auth not initialized. Check your API keys.", variant: "destructive" });
      return;
    }
    try {
      const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
      toast({ title: "Neural Handshake Successful", description: "Identity verified. Ready for initialization." });
    } catch (error: any) {
      console.error("Sign-in error:", error);
      let message = error.message || "The requested action is invalid. Ensure your Firebase config is correct.";
      
      if (error.code === 'auth/unauthorized-domain') {
        message = "Domain not authorized. Please add this domain to your Firebase Console > Authentication > Settings > Authorized domains.";
      } else if (error.code === 'auth/invalid-api-key') {
        message = "Invalid API Key. Check your NEXT_PUBLIC_FIREBASE_API_KEY in .env";
      } else if (error.code === 'auth/operation-not-allowed') {
        message = "Google Sign-In is not enabled. Go to Firebase Console > Auth > Sign-in method and enable Google.";
      }
      
      toast({ 
        title: "Handshake Failed", 
        description: `${message} (Code: ${error.code})`, 
        variant: "destructive" 
      });
    }
  };

  const runDatabaseSync = async () => {
    if (!db) {
      toast({ title: "Infrastructure Link Offline", description: "Firestore instance not available.", variant: "destructive" });
      return;
    }
    if (!user) {
      toast({ title: "Authentication Required", description: "Sign in required to initialize mesh.", variant: "destructive" });
      return;
    }
    
    setLoading(true);
    setProgress(5);

    try {
      // 1. Seed Core Services
      const services = [
        { title: "V8 Cloud Mesh", description: "High-performance serverless architecture.", icon: "Cloud", color: "text-blue-500", category: "Cloud Solutions", status: "Active", priority: 1, isFeatured: true },
        { title: "AI Neural Kernels", description: "Integrated LLM logic for edge nodes.", icon: "Code", color: "text-accent", category: "AI & Data Science", status: "Active", priority: 2, isFeatured: true }
      ];
      
      const servicesRef = collection(db, 'services');
      for (const s of services) {
        await addDoc(servicesRef, { ...s, createdAt: serverTimestamp() });
      }
      setProgress(40);

      // 2. Seed Industry Kernels
      const industriesRef = collection(db, 'industries');
      for (const ind of SAMPLE_INDUSTRIES) {
        await addDoc(industriesRef, { ...ind, createdAt: serverTimestamp() });
      }
      setProgress(70);

      // 3. Seed Initial Marketplace Asset
      const marketplaceRef = collection(db, 'marketplace');
      const marketplaceData = {
        name: "V8 Interface Kernel",
        price: "$149",
        category: "UI Kits",
        status: "Live",
        rating: 5,
        sales: 120,
        isFeatured: true,
        developer: "Teqbasket Core",
        createdAt: serverTimestamp()
      };
      
      await addDoc(marketplaceRef, marketplaceData);
      
      setProgress(100);
      toast({ title: "Mesh Sync Successful", description: "Initial nodes have been established." });
      
      setTimeout(() => {
        setStep(2);
        setLoading(false);
      }, 800);
      
    } catch (e: any) {
      console.error("Infrastructure Sync Failed:", e);
      toast({ 
        title: "Propagation Failed", 
        description: e.message || "Permission denied. Please ensure you are signed in and security rules are applied.", 
        variant: "destructive" 
      });
      setLoading(false);
    }
  };

  const finalizeInstallation = async () => {
    if (!db || !user) return;
    setLoading(true);

    const designData = {
      siteTitle: config.siteTitle,
      primaryColor: config.primaryColor,
      accentColor: config.accentColor,
      borderRadius: "md",
      updatedAt: serverTimestamp(),
      installed: true
    };

    const adminData = {
      uid: user.uid,
      email: user.email,
      role: 'Founding Admin',
      assignedAt: serverTimestamp()
    };

    try {
      // Register this user as the MASTER ADMIN
      await setDoc(doc(db, "settings", "admin"), adminData);
      await setDoc(doc(db, "settings", "design"), designData, { merge: true });
      await setDoc(doc(db, "settings", "homepage"), {
        heroTitle: "Architect",
        heroTitleAccent: "Digital Flow",
        heroSubtitle: "Welcome to your newly deployed V8 ecosystem. Your account is now the Founding Admin.",
        updatedAt: serverTimestamp()
      }, { merge: true });

      toast({ title: "Deployment Finalized", description: "Founding Admin node registered. Redirecting to terminal..." });
      router.push('/admin');
    } catch (e: any) {
      console.error("Finalization failed:", e);
      toast({ title: "Launch Failure", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (userLoading) return (
    <div className="min-h-screen bg-[#050608] flex items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#050608] flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/5 blur-[150px] rounded-full pointer-events-none" />
      
      <div className="max-w-xl w-full relative z-10">
        <div className="flex flex-col items-center mb-12">
          <div className="p-4 bg-primary rounded-2xl shadow-2xl shadow-primary/20 mb-6">
            <Cpu className="w-12 h-12 text-white animate-pulse" />
          </div>
          <h1 className="text-4xl font-headline font-bold tracking-tighter uppercase">
            Admin <span className="text-primary">Registry</span>
          </h1>
          <p className="text-muted-foreground text-xs font-mono uppercase tracking-[0.3em] mt-2">v1.0.0_STABLE_BUILD</p>
        </div>

        {!user ? (
          <Card className="bg-secondary/10 border-white/10 backdrop-blur-xl rounded-[2rem] overflow-hidden">
            <CardHeader className="text-center pt-10 px-10">
               <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
               <CardTitle className="text-2xl">Identity Handshake Required</CardTitle>
               <CardDescription className="text-sm">Authenticate via Google to register your account as the <strong>Founding Admin</strong>. This grants you absolute authority over the entire mesh.</CardDescription>
            </CardHeader>
            <CardContent className="p-10">
               <Button onClick={handleSignIn} className="w-full h-16 bg-primary font-bold rounded-xl gap-3 text-lg shadow-xl shadow-primary/20">
                 <Terminal className="w-6 h-6" /> Initialize Handshake
               </Button>
               <div className="mt-6 p-4 bg-background/50 border border-white/5 rounded-xl">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest text-center italic">Tip: Ensure your current URL is authorized in the Firebase Console and your API key in .env is correct.</p>
               </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {step === 1 && (
              <Card className="bg-secondary/10 border-white/10 backdrop-blur-xl rounded-[2rem] overflow-hidden">
                <CardHeader className="text-center pt-10 px-10">
                  <div className="mx-auto w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                    <Database className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-2xl">Infrastructure Sync</CardTitle>
                  <CardDescription className="text-sm">Authenticated as <strong>{user.email}</strong>. Ready to register this account as the Master Admin.</CardDescription>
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
                        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Master Privs</span>
                      </div>
                      <p className="text-xl font-headline font-bold">LOCKED</p>
                    </div>
                    <div className="p-4 bg-background/40 border border-white/5 rounded-2xl">
                      <div className="flex items-center gap-2 mb-2">
                        <Zap className="w-3 h-3 text-primary" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Status</span>
                      </div>
                      <p className="text-xl font-headline font-bold">READY</p>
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
              <Card className="bg-secondary/10 border-white/10 backdrop-blur-xl rounded-[2rem] overflow-hidden">
                <CardHeader className="text-center pt-10 px-10">
                  <div className="mx-auto w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center mb-4">
                    <Palette className="w-6 h-6 text-accent" />
                  </div>
                  <CardTitle className="text-2xl">Visual DNA</CardTitle>
                  <CardDescription className="text-sm">Define your platform's signature technical appearance across all edge nodes.</CardDescription>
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
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground">Primary Theme (HSL)</Label>
                        <Input 
                          value={config.primaryColor} 
                          onChange={e => setFormData({...config, primaryColor: e.target.value})}
                          className="h-12 bg-background/50 border-white/5 font-mono text-xs"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground">Accent Tone (HSL)</Label>
                        <Input 
                          value={config.accentColor} 
                          onChange={e => setFormData({...config, accentColor: e.target.value})}
                          className="h-12 bg-background/50 border-white/5 font-mono text-xs"
                        />
                      </div>
                    </div>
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
              <Card className="bg-secondary/10 border-white/10 backdrop-blur-xl rounded-[2rem] overflow-hidden">
                <CardHeader className="text-center pt-10 px-10">
                  <div className="mx-auto w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-10 h-10 text-green-500" />
                  </div>
                  <CardTitle className="text-2xl">Final Handshake</CardTitle>
                  <CardDescription className="text-sm">Neural configuration complete. Ready to activate planetary edge propagation and register your Admin ID.</CardDescription>
                </CardHeader>
                <CardContent className="p-10 space-y-8">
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
          </>
        )}
      </div>
    </div>
  );
}