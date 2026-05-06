"use client";

import { useState, useEffect } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, serverTimestamp, collection } from "firebase/firestore";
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
  Terminal,
  Zap,
  Save,
  Loader2,
  CreditCard,
  Play,
  Network,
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

  const { data: remoteSettings, isLoading: docLoading } = useDoc(settingsDocRef);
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
    const designUpdate = {
      maintenanceMode: settings.maintenanceMode,
      developerOverlay: settings.developerOverlay,
      updatedAt: serverTimestamp()
    };

    setDoc(settingsDocRef, data, { merge: true })
    .catch(async (e) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: settingsDocRef.path, operation: 'update', requestResourceData: data }));
    });

    setDoc(designDocRef, designUpdate, { merge: true })
    .catch(async (e) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: designDocRef.path, operation: 'update', requestResourceData: designUpdate }));
    });

    toast({ title: "System Configuration Propagated" });
    setSaving(false);
  };

  const handleSeedData = async () => {
    if (!db) return;
    setSeeding(true);
    
    const services = [
      { id: 'v8-cloud-mesh', data: { title: "V8 Cloud Mesh", description: "High-performance serverless architecture for enterprise scaling.", icon: "Cloud", color: "text-blue-500", category: "Cloud Solutions", isActive: true, priority: 1, isFeatured: true } },
      { id: 'ai-neural-kernels', data: { title: "AI Neural Kernels", description: "Integrated LLM logic for automated edge nodes.", icon: "Code", color: "text-accent", category: "AI & Data Science", isActive: true, priority: 2, isFeatured: true } },
      { id: 'mobile-core', data: { title: "Mobile Core", description: "Native-speed kernels for iOS and Android clusters.", icon: "Smartphone", color: "text-green-500", category: "Mobile Development", isActive: true, priority: 3, isFeatured: false } }
    ];
    
    services.forEach(s => {
      setDoc(doc(db, 'services', s.id), { ...s.data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
      .catch(async (e: any) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `services/${s.id}`, operation: 'write', requestResourceData: s.data }));
      });
    });

    const projects = [
      { id: 'global-ecommerce-hub', data: { title: "Global E-commerce Hub", description: "A high-performance retail mesh with real-time inventory synchronization.", category: "E-commerce", status: "Completed", progress: 100, priority: 1, isFeatured: true, isActive: true, tags: ["Next.js", "V8", "Stripe"] } },
      { id: 'ai-support-neural-node', data: { title: "AI Support Neural Node", description: "Automated customer support using agentic LLM pipelines.", category: "Artificial Intelligence", status: "Ongoing", progress: 75, priority: 2, isFeatured: true, isActive: true, tags: ["Genkit", "Gemini", "Firebase"] } }
    ];
    
    projects.forEach(p => {
      setDoc(doc(db, 'projects', p.id), { ...p.data, isActive: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
      .catch(async (e: any) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `projects/${p.id}`, operation: 'write', requestResourceData: p.data }));
      });
    });

    const consultations = [
      { id: 'sample-discovery-1', data: { name: "John Doe", email: "john@tech-corp.com", company: "TechCorp", date: "2024-11-20", timeSlot: "10:00 AM", topic: "V8 Mesh Migration", status: "Scheduled" } },
      { id: 'sample-discovery-2', data: { name: "Jane Smith", email: "jane@startup-v8.io", company: "NextGen", date: "2024-11-21", timeSlot: "02:00 PM", topic: "Agentic AI Integration", status: "Scheduled" } }
    ];

    consultations.forEach(c => {
      setDoc(doc(db, 'consultations', c.id), { ...c.data, createdAt: serverTimestamp() })
      .catch(async (e: any) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `consultations/${c.id}`, operation: 'write', requestResourceData: c.data }));
      });
    });

    const industries = [
      { id: 'fintech-node', data: { name: "Fintech", challenge: "High-frequency transaction kernels & 256-bit encryption mesh.", icon: "DollarSign", priority: 1, status: "Active", telemetry: "14ms Latency", throughput: "8.4 GB/s" } },
      { id: 'healthtech-node', data: { name: "Healthtech", challenge: "HIPAA-compliant data silos & neural diagnostic nodes.", icon: "Activity", priority: 2, status: "Active", telemetry: "Zero-Trust", throughput: "4.2 GB/s" } },
      { id: 'ecommerce-node', data: { name: "E-commerce", challenge: "Elastic inventory clusters & global checkout tunnels.", icon: "ShoppingBag", priority: 3, status: "Active", telemetry: "99.9% Uptime", throughput: "12.1 GB/s" } },
      { id: 'logistics-node', data: { name: "Logistics", challenge: "Autonomous fleet propagation & real-time pathfinding.", icon: "Truck", priority: 4, status: "Active", telemetry: "Real-time AI", throughput: "6.8 GB/s" } },
      { id: 'edtech-node', data: { name: "Edtech", challenge: "Scalable learning meshes & neural knowledge graphs.", icon: "GraduationCap", priority: 5, status: "Active", telemetry: "120k Users", throughput: "2.4 GB/s" } },
      { id: 'manufacturing-node', data: { name: "Manufacturing", challenge: "Smart factory automation & predictive maintenance loops.", icon: "Factory", priority: 6, status: "Active", telemetry: "IIoT Active", throughput: "5.5 GB/s" } },
      { id: 'realestate-node', data: { name: "Real Estate", challenge: "Tokenized property assets & smart contract registries.", icon: "Building", priority: 7, status: "Active", telemetry: "Blockchain Sync", throughput: "1.8 GB/s" } },
      { id: 'hospitality-node', data: { name: "Hospitality", challenge: "Yield management engines & global booking isolates.", icon: "Bed", priority: 8, status: "Active", telemetry: "API Stable", throughput: "3.1 GB/s" } },
      { id: 'entertainment-node', data: { name: "Entertainment", challenge: "High-bandwidth streaming nodes & content delivery meshes.", icon: "Play", priority: 9, status: "Active", telemetry: "4K Flow", throughput: "25.0 GB/s" } },
      { id: 'legal-node', data: { name: "Legal", challenge: "Immutable evidence chains & automated contract audits.", icon: "Scale", priority: 10, status: "Active", telemetry: "Encrypted", throughput: "0.9 GB/s" } },
      { id: 'automotive-node', data: { name: "Automotive", challenge: "Connected vehicle telemetry & autonomous driving kernels.", icon: "Car", priority: 11, status: "Active", telemetry: "Edge V2X", throughput: "18.2 GB/s" } },
      { id: 'agriculture-node', data: { name: "Agriculture", challenge: "Precision farming kernels & environmental sensor meshes.", icon: "Sprout", priority: 12, status: "Active", telemetry: "Satellite Link", throughput: "0.5 GB/s" } },
      { id: 'security-node', data: { name: "Cybersecurity", challenge: "Zero-day threat detection & automated cluster isolation.", icon: "Shield", priority: 13, status: "Active", telemetry: "Guard Active", throughput: "9.1 GB/s" } },
      { id: 'telecom-node', data: { name: "Telecommunications", challenge: "5G signal propagation & network slice orchestration.", icon: "Radio", priority: 14, status: "Active", telemetry: "Spectrum Sync", throughput: "40.0 GB/s" } },
      { id: 'aerospace-node', data: { name: "Aerospace", challenge: "High-altitude communication nodes & avionics telemetry.", icon: "Plane", priority: 15, status: "Active", telemetry: "Flight Stable", throughput: "14.4 GB/s" } },
      { id: 'insurance-node', data: { name: "Insurance", challenge: "Actuarial risk kernels & automated claims propagation.", icon: "Umbrella", priority: 16, status: "Active", telemetry: "Risk Model v4", throughput: "2.2 GB/s" } },
      { id: 'gaming-node', data: { name: "Gaming", challenge: "Low-latency multiplayer mesh & real-time state sync.", icon: "Gamepad2", priority: 17, status: "Active", telemetry: "8ms Latency", throughput: "32.0 GB/s" } },
      { id: 'hr-node', data: { name: "Human Resources", challenge: "Workforce analytics & neural talent acquisition nodes.", icon: "Users", priority: 18, status: "Active", telemetry: "Bio-Mesh", throughput: "1.4 GB/s" } },
      { id: 'banking-node', data: { name: "Banking", challenge: "Sovereign wealth registries & global clearing isolates.", icon: "Landmark", priority: 19, status: "Active", telemetry: "Master Node", throughput: "15.0 GB/s" } },
      { id: 'energy-node', data: { name: "Energy", challenge: "Smart grid stabilization & renewable energy propagation.", icon: "Zap", priority: 20, status: "Active", telemetry: "Load Balance", throughput: "10.2 GB/s" } }
    ];

    industries.forEach(ind => {
      setDoc(doc(db, 'industries', ind.id), { ...ind.data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
      .catch(async (e: any) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `industries/${ind.id}`, operation: 'write', requestResourceData: ind.data }));
      });
    });

    const products = [
      {
        id: 'v8-core-engine',
        data: {
          name: "V8 Core Engine",
          price: "$499",
          category: "Web Templates",
          shortDescription: "Ultra-fast Next.js 15 starter optimized for V8 isolates.",
          description: "A production-hardened web engine featuring zero-latency hydration and tree-shaken bytecode optimization.",
          version: "1.0.0",
          isActive: true,
          sales: 42,
          rating: 5.0,
          imageUrl: "https://picsum.photos/seed/v8core/800/600",
          developer: "Teqbasket Core",
          tags: ["Next.js", "V8", "TypeScript"],
          isFeatured: true
        }
      },
      {
        id: 'quantum-analytics',
        data: {
          name: "Quantum Analytics",
          price: "$299",
          category: "Data Visualization",
          shortDescription: "Real-time telemetry dashboard with 3D projection.",
          description: "Establish a high-fidelity data visualization mesh for your enterprise telemetry.",
          version: "2.1.4",
          isActive: true,
          sales: 128,
          rating: 4.8,
          imageUrl: "https://picsum.photos/seed/quantum/800/600",
          developer: "Teqbasket Core",
          tags: ["Three.js", "Analytics", "Real-time"],
          isFeatured: false
        }
      }
    ];

    products.forEach(p => {
      const finalData = { 
        ...p.data, 
        features: ["V8 Isolate Compatible", "Zero-Trust Architecture", "Instant Edge Hydration", "Full Source Access"],
        changelog: "v" + p.data.version + " - Initial production mesh deployment.",
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      setDoc(doc(db, 'marketplace', p.id), finalData)
      .catch(async (e: any) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `marketplace/${p.id}`, operation: 'write', requestResourceData: finalData }));
      });
    });

    toast({ title: "Infrastructure Mesh Seeded", description: "Technical kernels initialized successfully." });
    setSeeding(false);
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
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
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
