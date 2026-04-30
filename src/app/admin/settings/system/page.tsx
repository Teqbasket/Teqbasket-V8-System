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
  RefreshCw,
  Lock,
  Terminal,
  Zap,
  Save,
  Loader2,
  Download,
  Trash2,
  CreditCard,
  DollarSign,
  Webhook,
  Play,
  Users,
  Activity,
  Network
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
  stripeMode: "Test"
};

export default function SystemSettings() {
  const db = useFirestore();
  const settingsDocRef = useMemoFirebase(() => db ? doc(db, "settings", "system") : null, [db]);
  const { data: remoteSettings, loading: docLoading } = useDoc(settingsDocRef);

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
    if (!settingsDocRef) return;
    setSaving(true);
    const data = { ...settings, updatedAt: serverTimestamp() };
    setDoc(settingsDocRef, data, { merge: true })
      .then(() => toast({ title: "System Configuration Saved" }))
      .catch(e => {
        setSaving(false);
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: settingsDocRef.path, operation: 'update', requestResourceData: data }));
      })
      .finally(() => setSaving(false));
  };

  const handleSeedData = async () => {
    if (!db) return;
    setSeeding(true);
    try {
      // Seed Services
      const services = [
        { title: "V8 Cloud Mesh", description: "High-performance serverless architecture.", icon: "Cloud", color: "text-blue-500", category: "Cloud Solutions", status: "Active", priority: 1, isFeatured: true },
        { title: "AI Neural Kernels", description: "Integrated LLM logic for edge nodes.", icon: "Code", color: "text-accent", category: "AI & Data Science", status: "Active", priority: 2, isFeatured: true }
      ];
      for (const s of services) {
        await addDoc(collection(db, 'services'), { ...s, createdAt: serverTimestamp() });
      }

      // Seed Projects
      const projects = [
        { title: "Global E-commerce Hub", description: "A high-performance retail mesh with real-time inventory synchronization.", category: "E-commerce", status: "Completed", progress: 100, priority: 1, isFeatured: true, tags: ["Next.js", "V8", "Stripe"] },
        { title: "AI Support Neural Node", description: "Automated customer support using agentic LLM pipelines.", category: "Artificial Intelligence", status: "Ongoing", progress: 75, priority: 2, isFeatured: true, tags: ["Genkit", "Gemini", "Firebase"] }
      ];
      for (const p of projects) {
        await addDoc(collection(db, 'projects'), { ...p, createdAt: serverTimestamp() });
      }

      // Seed Pricing Plans
      const plans = [
        { name: "Starter Mesh", monthlyPrice: 49, yearlyPrice: 470, features: ["5 Active Nodes", "Basic Edge Analytics", "Community Support"], isPopular: false, priority: 1, status: "Active" },
        { name: "Professional Engine", monthlyPrice: 99, yearlyPrice: 950, features: ["Unlimited Nodes", "Advanced Telemetry", "Priority Neural Support", "Custom Domains"], isPopular: true, priority: 2, status: "Active" },
        { name: "Enterprise Cluster", monthlyPrice: 299, yearlyPrice: 2800, features: ["Dedicated V8 Isolates", "Zero-Trust Auditing", "24/7 Dedicated Architect", "Global Failover"], isPopular: false, priority: 3, status: "Active" }
      ];
      for (const p of plans) {
        await addDoc(collection(db, 'pricing-plans'), { ...p, createdAt: serverTimestamp() });
      }

      // Seed Marketplace
      const marketplaceRef = collection(db, 'marketplace');
      await addDoc(marketplaceRef, {
        name: "V8 Interface Kernel",
        price: "$149",
        category: "UI Kits",
        status: "Live",
        rating: 5,
        sales: 120,
        isFeatured: true,
        developer: "Teqbasket Core",
        description: "Atomic component architecture with zero-dependency logic and high-speed V8 hydration paths.",
        tags: ["React", "Tailwind", "V8"],
        createdAt: serverTimestamp()
      });

      toast({ title: "Infrastructure Mesh Seeded", description: "Services, projects, plans, and digital assets have been initialized." });
    } catch (e) {
      toast({ title: "Seeding Failed", variant: "destructive" });
    } finally {
      setSeeding(false);
    }
  };

  if (docLoading && db) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">System Configuration</h1>
          <p className="text-sm text-muted-foreground">Manage core infrastructure, security protocols, and system health.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button variant="outline" onClick={handleSeedData} disabled={seeding} className="gap-2 border-primary/20 hover:bg-primary/10">
            {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            Seed Production Data
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-primary gap-2 min-w-[140px]">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mb-8">
        <Card className="bg-secondary/10 border-border relative overflow-hidden group">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between relative z-10">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">V8 Isolate CPU</CardTitle>
              <Cpu className="w-4 h-4 text-primary animate-spin" style={{ animationDuration: '3s' }} />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold mb-2">{pulse.toFixed(1)}%</div>
            <Progress value={pulse} className="h-1" />
          </CardContent>
        </Card>
        <Card className="bg-secondary/10 border-border relative overflow-hidden group">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between relative z-10">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Global Storage</CardTitle>
              <HardDrive className="w-4 h-4 text-accent" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold mb-2">45.2 GB <span className="text-xs font-normal text-muted-foreground">/ 100 GB</span></div>
            <Progress value={45.2} className="h-1 bg-accent/10" />
          </CardContent>
        </Card>
        <Card className="bg-secondary/10 border-border relative overflow-hidden group sm:col-span-2 md:col-span-1">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between relative z-10">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Mesh Latency</CardTitle>
              <CloudLightning className="w-4 h-4 text-yellow-500" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold mb-2">24ms</div>
            <div className="flex items-center gap-1 text-[10px] text-green-500 font-bold uppercase tracking-widest">
              <Zap className="w-3 h-3" /> Optimal Performance
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="security" className="space-y-6">
        <TabsList className="bg-secondary/30 w-full sm:w-auto overflow-x-auto justify-start h-auto p-1">
          <TabsTrigger value="security" className="gap-2 py-2 px-4"><ShieldAlert className="w-4 h-4" /> Security</TabsTrigger>
          <TabsTrigger value="payments" className="gap-2 py-2 px-4"><CreditCard className="w-4 h-4" /> Payments</TabsTrigger>
        </TabsList>

        <TabsContent value="security">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Access Control</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Two-Factor Authentication</Label>
                  <p className="text-xs text-muted-foreground">Require 2FA for master admin accounts</p>
                </div>
                <Switch checked={settings.twoFactorAuth} onCheckedChange={(val) => setSettings({...settings, twoFactorAuth: val})} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Stripe Integration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Publishable Key</Label>
                <Input value={settings.stripePublishableKey} onChange={(e) => setSettings({...settings, stripePublishableKey: e.target.value})} placeholder="pk_test_..." />
              </div>
              <div className="space-y-2">
                <Label>Secret Key</Label>
                <Input type="password" value={settings.stripeSecretKey} onChange={(e) => setSettings({...settings, stripeSecretKey: e.target.value})} placeholder="sk_test_..." />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}