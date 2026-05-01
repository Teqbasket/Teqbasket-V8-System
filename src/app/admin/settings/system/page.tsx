"use client";

import { useState, useEffect, useMemo } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, serverTimestamp, collection, addDoc } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Cpu, 
  Database, 
  ShieldAlert, 
  HardDrive, 
  CloudLightning,
  Lock,
  Terminal,
  Zap,
  Save,
  Loader2,
  CreditCard,
  Play,
  Activity,
  Network,
  Settings2,
  MonitorCheck
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const DEFAULT_SYSTEM_SETTINGS = {
  twoFactorAuth: true,
  sessionTimeout: "30",
  whitelistedIps: "",
  firebaseSecret: "••••••••••••••••••••••••",
  genkitSecret: "••••••••••••••••••••••••",
  stripePublishableKey: "",
  stripeSecretKey: "",
  stripeWebhookSecret: "",
  stripeCurrency: "CAD",
  stripeMode: "Test",
  maintenanceMode: false,
  developerOverlay: true,
  debugConsole: false,
  apiLogging: true
};

export default function SystemSettings() {
  const db = useFirestore();
  const settingsDocRef = useMemoFirebase(() => db ? doc(db, "settings", "system") : null, [db]);
  const designDocRef = useMemoFirebase(() => db ? doc(db, "settings", "design") : null, [db]);

  const { data: remoteSettings, loading: docLoading } = useDoc(settingsDocRef);
  const { data: designSettings } = useDoc(designDocRef);

  const [settings, setSettings] = useState(DEFAULT_SYSTEM_SETTINGS);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [pulse, setPulse] = useState(12.4);

  useEffect(() => {
    if (remoteSettings) {
      setSettings(prev => ({ ...prev, ...remoteSettings }));
    }
  }, [remoteSettings]);

  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(prev => {
        const next = prev + (Math.random() - 0.5) * 2;
        return Math.max(10, Math.min(30, next));
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleSave = () => {
    if (!settingsDocRef || !designDocRef) return;
    setSaving(true);
    
    const data = { ...settings, updatedAt: serverTimestamp() };
    
    // Propagate maintenance mode and developer overlay to the design node as well
    const designUpdate = {
      maintenanceMode: settings.maintenanceMode,
      developerOverlay: settings.developerOverlay,
      updatedAt: serverTimestamp()
    };

    Promise.all([
      setDoc(settingsDocRef, data, { merge: true }),
      setDoc(designDocRef, designUpdate, { merge: true })
    ])
    .then(() => toast({ title: "System Configuration Saved" }))
    .catch(e => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: settingsDocRef.path, operation: 'update', requestResourceData: data }));
    })
    .finally(() => setSaving(false));
  };

  const handleSeedData = async () => {
    if (!db) return;
    setSeeding(true);
    try {
      // 1. Seed Services
      const services = [
        { title: "V8 Cloud Mesh", description: "High-performance serverless architecture for enterprise scaling.", icon: "Cloud", color: "text-blue-500", category: "Cloud Solutions", status: "Active", priority: 1, isFeatured: true },
        { title: "AI Neural Kernels", description: "Integrated LLM logic for automated edge nodes.", icon: "Code", color: "text-accent", category: "AI & Data Science", status: "Active", priority: 2, isFeatured: true }
      ];
      for (const s of services) {
        await addDoc(collection(db, 'services'), { ...s, createdAt: serverTimestamp() });
      }

      // 2. Seed Projects
      const projects = [
        { title: "Global E-commerce Hub", description: "A high-performance retail mesh with real-time inventory synchronization.", category: "E-commerce", status: "Completed", progress: 100, priority: 1, isFeatured: true, tags: ["Next.js", "V8", "Stripe"] },
        { title: "AI Support Neural Node", description: "Automated customer support using agentic LLM pipelines.", category: "Artificial Intelligence", status: "Ongoing", progress: 75, priority: 2, isFeatured: true, tags: ["Genkit", "Gemini", "Firebase"] }
      ];
      for (const p of projects) {
        await addDoc(collection(db, 'projects'), { ...p, createdAt: serverTimestamp() });
      }

      // 3. Seed 10 Marketplace Products
      const products = [
        {
          name: "V8 Core Engine",
          price: "$499",
          category: "Web Templates",
          shortDescription: "Ultra-fast Next.js 15 starter optimized for V8 isolates.",
          description: "A production-hardened web engine featuring zero-latency hydration and tree-shaken bytecode optimization.",
          version: "1.0.0",
          status: "Live",
          sales: 42,
          rating: 5.0,
          imageUrl: "https://picsum.photos/seed/v8core/800/600",
          developer: "Teqbasket Core",
          tags: ["Next.js", "V8", "TypeScript"],
          isFeatured: true
        },
        {
          name: "Quantum Analytics",
          price: "$299",
          category: "Data Visualization",
          shortDescription: "Real-time telemetry dashboard with 3D projection.",
          description: "Establish a high-fidelity data visualization mesh for your enterprise telemetry.",
          version: "2.1.4",
          status: "Live",
          sales: 128,
          rating: 4.8,
          imageUrl: "https://picsum.photos/seed/quantum/800/600",
          developer: "Teqbasket Core",
          tags: ["Three.js", "Analytics", "Real-time"],
          isFeatured: false
        },
        {
          name: "Neural Chatbot Node",
          price: "$149",
          category: "AI Models",
          shortDescription: "Agentic AI pipeline for customer interaction.",
          description: "A modular AI kernel ready for Gemini integration and automated support orchestration.",
          version: "1.2.0",
          status: "Live",
          sales: 256,
          rating: 4.9,
          imageUrl: "https://picsum.photos/seed/neural/800/600",
          developer: "Teqbasket Labs",
          tags: ["Genkit", "AI", "LLM"],
          isFeatured: true
        },
        {
          name: "Zero-Trust Security Mesh",
          price: "$399",
          category: "Backend Engines",
          shortDescription: "Biometric-ready auth kernel with multi-layered encryption.",
          description: "Fortify your infrastructure with our proprietary zero-trust authentication and authorization node.",
          version: "3.0.1",
          status: "Live",
          sales: 89,
          rating: 5.0,
          imageUrl: "https://picsum.photos/seed/security/800/600",
          developer: "Teqbasket Security",
          tags: ["Security", "Auth", "Encryption"],
          isFeatured: true
        },
        {
          name: "Omni-Channel UI Kit",
          price: "$99",
          category: "UI Kits",
          shortDescription: "Adaptive design kernels for web and mobile.",
          description: "A comprehensive collection of self-assembling UI components for cross-platform synchronization.",
          version: "1.5.0",
          status: "Live",
          sales: 512,
          rating: 4.7,
          imageUrl: "https://picsum.photos/seed/omni/800/600",
          developer: "Teqbasket Design",
          tags: ["Shadcn", "Tailwind", "Design"],
          isFeatured: false
        },
        {
          name: "Elastic SaaS Starter",
          price: "$599",
          category: "Full Stack Apps",
          shortDescription: "Complete multi-tenant SaaS kernel with billing.",
          description: "Launch your next SaaS in minutes with our fully integrated subscription and user management mesh.",
          version: "2.0.0",
          status: "Live",
          sales: 15,
          rating: 5.0,
          imageUrl: "https://picsum.photos/seed/saas/800/600",
          developer: "Teqbasket Core",
          tags: ["SaaS", "Stripe", "Fullstack"],
          isFeatured: true
        },
        {
          name: "Native Mobile Bridge",
          price: "$349",
          category: "Mobile Starters",
          shortDescription: "React Native kernel with V8 synchronization.",
          description: "Synchronize your business logic between web and mobile native shells with absolute state consistency.",
          version: "1.1.0",
          status: "Live",
          sales: 64,
          rating: 4.6,
          imageUrl: "https://picsum.photos/seed/mobile/800/600",
          developer: "Teqbasket Mobile",
          tags: ["React Native", "iOS", "Android"],
          isFeatured: false
        },
        {
          name: "Automated ERP Kernel",
          price: "$899",
          category: "Backend Engines",
          shortDescription: "Mission-critical resource planning infrastructure.",
          description: "A high-performance ERP node for synchronizing financial and logistics datasets at the edge.",
          version: "4.2.0",
          status: "Live",
          sales: 8,
          rating: 5.0,
          imageUrl: "https://picsum.photos/seed/erp/800/600",
          developer: "Teqbasket Core",
          tags: ["ERP", "Enterprise", "Logic"],
          isFeatured: true
        },
        {
          name: "Serverless API Proxy",
          price: "$199",
          category: "Plugins & Addons",
          shortDescription: "Edge-optimized API gateway with caching.",
          description: "Establish high-speed API tunnels with automated rate limiting and global caching logic.",
          version: "1.0.5",
          status: "Live",
          sales: 312,
          rating: 4.5,
          imageUrl: "https://picsum.photos/seed/api/800/600",
          developer: "Teqbasket Labs",
          tags: ["API", "Serverless", "Edge"],
          isFeatured: false
        },
        {
          name: "High-Speed CDN Mesh",
          price: "$249",
          category: "Plugins & Addons",
          shortDescription: "Global asset propagation plugin.",
          description: "Automate the delivery of your digital assets to planetary edge nodes with zero-trust verification.",
          version: "2.2.1",
          status: "Live",
          sales: 145,
          rating: 4.9,
          imageUrl: "https://picsum.photos/seed/cdn/800/600",
          developer: "Teqbasket Core",
          tags: ["CDN", "Propagation", "Assets"],
          isFeatured: false
        }
      ];

      for (const p of products) {
        await addDoc(collection(db, 'marketplace'), { 
          ...p, 
          features: [
            "V8 Isolate Compatible",
            "Zero-Trust Architecture",
            "Instant Edge Hydration",
            "Full Source Access"
          ],
          changelog: "v" + p.version + " - Initial production mesh deployment.",
          createdAt: serverTimestamp() 
        });
      }

      toast({ title: "Infrastructure Mesh Seeded", description: "Services, Projects, and 10 Marketplace Products initialized." });
    } catch (e) {
      toast({ title: "Seeding Failed", variant: "destructive" });
    } finally {
      setSeeding(false);
    }
  };

  if (docLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-4xl font-bold tracking-tight uppercase">System Configuration</h1>
          <p className="text-sm text-muted-foreground font-light">Manage core infrastructure, mesh protocols, and platform availability.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button variant="outline" onClick={handleSeedData} disabled={seeding} className="gap-2 border-primary/20 hover:bg-primary/10">
            {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            Seed Data Mesh
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-primary gap-2 min-w-[140px] font-bold shadow-xl shadow-primary/20 uppercase tracking-widest">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Propagate
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mb-8">
        <Card className="bg-secondary/10 border-white/5 relative overflow-hidden group">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between relative z-10">
              <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">V8 Isolate CPU</CardTitle>
              <Cpu className="w-4 h-4 text-primary animate-spin" style={{ animationDuration: '3s' }} />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold mb-2 font-mono">{pulse.toFixed(1)}%</div>
            <Progress value={pulse} className="h-1 bg-white/5" />
          </CardContent>
        </Card>
        <Card className="bg-secondary/10 border-white/5 relative overflow-hidden group">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between relative z-10">
              <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Mesh Storage</CardTitle>
              <HardDrive className="w-4 h-4 text-accent" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold mb-2 font-mono">45.2 GB <span className="text-xs font-normal text-muted-foreground">/ 100 GB</span></div>
            <Progress value={45.2} className="h-1 bg-accent/10" />
          </CardContent>
        </Card>
        <Card className="bg-secondary/10 border-white/5 relative overflow-hidden group">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between relative z-10">
              <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Node Latency</CardTitle>
              <CloudLightning className="w-4 h-4 text-yellow-500 animate-pulse" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold mb-2 font-mono">14ms</div>
            <div className="flex items-center gap-1 text-[8px] text-green-500 font-bold uppercase tracking-widest">
              <Zap className="w-3 h-3" /> OPTIMAL_FLOW
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="availability" className="space-y-6">
        <TabsList className="bg-secondary/30 w-full sm:w-auto overflow-x-auto justify-start h-auto p-1 rounded-xl">
          <TabsTrigger value="availability" className="gap-2 py-2.5 px-6"><MonitorCheck className="w-4 h-4" /> Availability</TabsTrigger>
          <TabsTrigger value="mesh" className="gap-2 py-2.5 px-6"><Network className="w-4 h-4" /> V8 Mesh</TabsTrigger>
          <TabsTrigger value="security" className="gap-2 py-2.5 px-6"><ShieldAlert className="w-4 h-4" /> Security</TabsTrigger>
          <TabsTrigger value="payments" className="gap-2 py-2.5 px-6"><CreditCard className="w-4 h-4" /> Financials</TabsTrigger>
        </TabsList>

        <TabsContent value="availability" className="animate-in fade-in-50 duration-500">
           <Card className="bg-secondary/10 border-white/5">
              <CardHeader>
                 <CardTitle className="text-xl">Platform Availability Nodes</CardTitle>
                 <CardDescription>Control public access and developer visibility across the global mesh.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                 <div className="flex items-center justify-between p-6 bg-background/50 rounded-2xl border border-white/10 shadow-2xl">
                    <div className="space-y-1">
                       <h4 className="font-bold text-lg flex items-center gap-2">
                          Maintenance Mode 
                          {settings.maintenanceMode && <Zap className="w-4 h-4 text-yellow-500 animate-pulse fill-current" />}
                       </h4>
                       <p className="text-sm text-muted-foreground">Redirect all public traffic to the Neural Calibration page.</p>
                    </div>
                    <Switch checked={settings.maintenanceMode} onCheckedChange={(val) => setSettings({...settings, maintenanceMode: val})} className="data-[state=checked]:bg-destructive" />
                 </div>

                 <div className="grid md:grid-cols-2 gap-6">
                    <div className="flex items-center justify-between p-6 bg-background/50 rounded-2xl border border-white/10">
                       <div className="space-y-1">
                          <h4 className="font-bold">Developer Overlay</h4>
                          <p className="text-xs text-muted-foreground">Show technical telemetry on the public frontend.</p>
                       </div>
                       <Switch checked={settings.developerOverlay} onCheckedChange={(val) => setSettings({...settings, developerOverlay: val})} />
                    </div>
                    <div className="flex items-center justify-between p-6 bg-background/50 rounded-2xl border border-white/10">
                       <div className="space-y-1">
                          <h4 className="font-bold">Debug Console</h4>
                          <p className="text-xs text-muted-foreground">Enable the 'Under Console' mode for tech staff.</p>
                       </div>
                       <Switch checked={settings.debugConsole} onCheckedChange={(val) => setSettings({...settings, debugConsole: val})} />
                    </div>
                 </div>
              </CardContent>
           </Card>
        </TabsContent>

        <TabsContent value="mesh" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-white/5">
            <CardHeader>
              <CardTitle className="text-xl">Mesh Protocols</CardTitle>
              <CardDescription>Configure V8 isolate behaviors and API synchronization.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                     <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">API Secret Registry</Label>
                     <Input type="password" value={settings.firebaseSecret} onChange={(e) => setSettings({...settings, firebaseSecret: e.target.value})} className="bg-background/50 border-white/5 font-mono" />
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Genkit Neural Key</Label>
                     <Input type="password" value={settings.genkitSecret} onChange={(e) => setSettings({...settings, genkitSecret: e.target.value})} className="bg-background/50 border-white/5 font-mono" />
                  </div>
               </div>
               <div className="flex items-center justify-between p-6 bg-background/50 rounded-2xl border border-white/10">
                  <div className="space-y-1">
                     <h4 className="font-bold">Real-time API Logging</h4>
                     <p className="text-xs text-muted-foreground">Stream detailed execution logs to the administrative console.</p>
                  </div>
                  <Switch checked={settings.apiLogging} onCheckedChange={(val) => setSettings({...settings, apiLogging: val})} />
               </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-white/5">
            <CardHeader>
              <CardTitle className="text-xl">Zero-Trust Registry</CardTitle>
              <CardDescription>Fortify administrative access and session integrity.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-6 bg-background/50 rounded-2xl border border-white/10">
                <div className="space-y-1">
                  <h4 className="font-bold">2FA Master Guard</h4>
                  <p className="text-xs text-muted-foreground">Require biometric or hardware-key 2FA for all admin nodes.</p>
                </div>
                <Switch checked={settings.twoFactorAuth} onCheckedChange={(val) => setSettings({...settings, twoFactorAuth: val})} />
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Session Timeout (Minutes)</Label>
                    <Input value={settings.sessionTimeout} onChange={(e) => setSettings({...settings, sessionTimeout: e.target.value})} className="bg-background/50 border-white/5" />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">IP Whitelist Registry</Label>
                    <Input value={settings.whitelistedIps} onChange={(e) => setSettings({...settings, whitelistedIps: e.target.value})} placeholder="0.0.0.0, 127.0.0.1" className="bg-background/50 border-white/5" />
                 </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-white/5">
            <CardHeader>
              <CardTitle className="text-xl">Financial Tunnel (Stripe)</CardTitle>
              <CardDescription>Synchronize secure payment nodes with your Stripe merchant account.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Publishable Key</Label>
                  <Input value={settings.stripePublishableKey} onChange={(e) => setSettings({...settings, stripePublishableKey: e.target.value})} placeholder="pk_test_..." className="bg-background/50 border-white/5 font-mono text-xs" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Secret Key</Label>
                  <Input type="password" value={settings.stripeSecretKey} onChange={(e) => setSettings({...settings, stripeSecretKey: e.target.value})} placeholder="sk_test_..." className="bg-background/50 border-white/5 font-mono text-xs" />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Webhook Node Secret</Label>
                    <Input type="password" value={settings.stripeWebhookSecret} onChange={(e) => setSettings({...settings, stripeWebhookSecret: e.target.value})} className="bg-background/50 border-white/5 font-mono text-xs" />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Currency Node</Label>
                    <select value={settings.stripeCurrency} onChange={(e) => setSettings({...settings, stripeCurrency: e.target.value})} className="w-full h-10 px-3 bg-background/50 border border-white/5 rounded-md text-sm">
                       <option>CAD</option>
                       <option>USD</option>
                       <option>EUR</option>
                    </select>
                 </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}