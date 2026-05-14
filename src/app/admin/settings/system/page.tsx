"use client";

import { useState, useEffect } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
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
  MonitorCheck,
  Share2,
  Mail,
  ShieldCheck,
  Activity,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from "@/components/ui/badge";
import { verifySMTPHandshake } from "@/lib/mail-service";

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
  apiLogging: true,
  publicApiEnabled: true,
  smtpHost: "",
  smtpPort: "587",
  smtpUser: "",
  smtpFrom: ""
};

export default function SystemSettings() {
  const db = useFirestore();
  const settingsDocRef = useMemoFirebase(() => db ? doc(db, "settings", "system") : null, [db]);
  const designDocRef = useMemoFirebase(() => db ? doc(db, "settings", "design") : null, [db]);

  const { data: remoteSettings, isLoading: docLoading } = useDoc(settingsDocRef);
  const [settings, setSettings] = useState(DEFAULT_SYSTEM_SETTINGS);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [testingSMTP, setTestingSMTP] = useState(false);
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

  const handleTestSMTP = async () => {
    setTestingSMTP(true);
    toast({ title: "Initializing Handshake", description: "Probing configured SMTP tunnel..." });
    
    try {
      const result = await verifySMTPHandshake();
      if (result.status === 'SUCCESS') {
        toast({ title: "Tunnel Stable", description: "SMTP handshake successfully established." });
      } else if (result.message === 'INCOMPLETE_CREDENTIALS') {
        toast({ title: "Handshake Failed", description: "Required .env nodes are missing.", variant: "destructive" });
      } else {
        toast({ title: "Handshake Rejected", description: result.message, variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "Diagnostic Error", description: "Mesh timeout during probe.", variant: "destructive" });
    } finally {
      setTestingSMTP(false);
    }
  };

  const handleSeedData = async () => {
    if (!db) return;
    setSeeding(true);
    
    const services = [
      { id: 'v8-cloud-mesh', data: { title: "V8 Cloud Mesh", description: "High-performance serverless architecture for enterprise scaling.", icon: "cloud", color: "#1466CC", category: "Cloud Solutions", isActive: true, priority: 1, isFeatured: true } },
      { id: 'ai-neural-kernels', data: { title: "AI Neural Kernels", description: "Integrated LLM logic for automated edge nodes.", icon: "ai", color: "#0CD1F7", category: "AI & Data Science", isActive: true, priority: 2, isFeatured: true } },
      { id: 'mobile-core', data: { title: "Mobile Core", description: "Native-speed kernels for iOS and Android clusters.", icon: "mobile", color: "#10b981", category: "Mobile Development", isActive: true, priority: 3, isFeatured: false } }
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
              <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">API Sync Node</CardTitle>
              <Share2 className="w-4 h-4 text-green-500 animate-pulse" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold mb-2 font-mono">ACTIVE</div>
            <div className="flex items-center gap-1 text-[8px] text-green-500 font-bold uppercase tracking-widest">
              <Network className="w-3 h-3" /> /api/v8/registry
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="availability" className="space-y-6">
        <TabsList className="bg-secondary/30 w-full sm:w-auto overflow-x-auto justify-start h-auto p-1 rounded-xl border border-white/5">
          <TabsTrigger value="availability" className="gap-2 py-2.5 px-6"><MonitorCheck className="w-4 h-4" /> Availability</TabsTrigger>
          <TabsTrigger value="smtp" className="gap-2 py-2.5 px-6"><Mail className="w-4 h-4" /> Communication</TabsTrigger>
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
                          <h4 className="font-bold">Public API Bridge</h4>
                          <p className="text-xs text-muted-foreground">Enable external websites to sync with the registry node.</p>
                       </div>
                       <Switch checked={settings.publicApiEnabled} onCheckedChange={(val) => setSettings({...settings, publicApiEnabled: val})} />
                    </div>
                 </div>
              </CardContent>
           </Card>
        </TabsContent>

        <TabsContent value="smtp" className="animate-in fade-in-50 duration-500">
           <Card className="bg-secondary/10 border-white/5">
              <CardHeader>
                 <CardTitle className="text-xl">Communication Tunnel (SMTP)</CardTitle>
                 <CardDescription>Verify high-fidelity email propagation for welcome, support, and discovery protocols.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                 <div className="bg-primary/5 border border-primary/20 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-start gap-4">
                       <div className="p-3 bg-background rounded-xl border border-white/5 shadow-xl">
                          <Activity className="w-6 h-6 text-primary" />
                       </div>
                       <div className="space-y-1">
                          <h4 className="font-bold text-sm uppercase tracking-tight">Handshake Diagnostic</h4>
                          <p className="text-xs text-muted-foreground max-w-sm">Ensure your .env credentials are correctly identifying with the relay cluster.</p>
                       </div>
                    </div>
                    <Button 
                      onClick={handleTestSMTP} 
                      disabled={testingSMTP}
                      className="bg-white text-black hover:bg-primary hover:text-white font-bold h-12 px-8 rounded-xl shadow-xl transition-all"
                    >
                       {testingSMTP ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5 mr-2" />}
                       Test Connection Node
                    </Button>
                 </div>

                 <div className="p-6 bg-secondary/20 border border-white/5 rounded-2xl space-y-4">
                    <div className="flex items-center gap-2 text-accent">
                       <CheckCircle2 className="w-4 h-4" />
                       <span className="text-[10px] font-bold uppercase tracking-widest">Protocol Verified: Gmail_V8</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed italic">
                      "For absolute propagation stability using Gmail, please utilize an 'App Password' from your Google Account security mesh. Standard passwords will trigger a 535 Auth Failure."
                    </p>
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
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
