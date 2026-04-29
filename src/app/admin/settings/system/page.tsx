
"use client";

import { useState, useEffect, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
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

const SAMPLE_INDUSTRIES = [
  { name: "Healthcare", challenge: "Biometric Data Privacy Kernels", icon: "Activity", priority: 1, status: "Active" },
  { name: "Fintech", challenge: "High-Frequency Transaction Nodes", icon: "DollarSign", priority: 2, status: "Active" },
  { name: "Logistics", challenge: "Autonomous Route Propagation", icon: "Truck", priority: 3, status: "Active" },
  { name: "E-commerce", challenge: "Dynamic Inventory Synapse", icon: "ShoppingBag", priority: 4, status: "Active" },
  { name: "Education", challenge: "Adaptive Learning Neural Nodes", icon: "GraduationCap", priority: 5, status: "Active" },
  { name: "Energy", challenge: "Smart Grid Telemetry Mesh", icon: "Zap", priority: 6, status: "Active" },
  { name: "Manufacturing", challenge: "Predictive Maintenance Kernels", icon: "Factory", priority: 7, status: "Active" },
  { name: "Real Estate", challenge: "Automated Valuation Engines", icon: "Building", priority: 8, status: "Active" },
  { name: "Hospitality", challenge: "Guest Experience Orchestration", icon: "Bed", priority: 9, status: "Active" },
  { name: "Media", challenge: "High-Bandwidth Propagation", icon: "Play", priority: 10, status: "Active" },
  { name: "Legal", challenge: "Automated Discovery Kernels", icon: "Scale", priority: 11, status: "Active" },
  { name: "Automotive", challenge: "V2X Protocol Synchronization", icon: "Car", priority: 12, status: "Active" },
  { name: "Agriculture", challenge: "Precision Sensor Mesh", icon: "Sprout", priority: 13, status: "Active" },
  { name: "Security", challenge: "Zero-Trust Surveillance Nodes", icon: "Shield", priority: 14, status: "Active" },
  { name: "Telecom", challenge: "5G Signal Propagation Logic", icon: "Radio", priority: 15, status: "Active" },
  { name: "Aerospace", challenge: "High-Fidelity Avionics Telemetry", icon: "Plane", priority: 16, status: "Active" },
  { name: "Insurance", challenge: "Dynamic Risk Assessment Kernels", icon: "Umbrella", priority: 17, status: "Active" },
  { name: "Gaming", challenge: "Low-Latency State Synchronization", icon: "Gamepad2", priority: 18, status: "Active" },
  { name: "HR Tech", challenge: "Neural Talent Matching Mesh", icon: "Users", priority: 19, status: "Active" },
  { name: "Government", challenge: "Public Sector Ledger Nodes", icon: "Landmark", priority: 20, status: "Active" },
];

export default function SystemSettings() {
  const db = useFirestore();
  
  const settingsDocRef = useMemo(() => {
    if (!db) return null;
    return doc(db, "settings", "system");
  }, [db]);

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
      .catch(e => errorEmitter.emit('permission-error', new FirestorePermissionError({ path: settingsDocRef.path, operation: 'update', requestResourceData: data })))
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

      // Seed Industries
      for (const ind of SAMPLE_INDUSTRIES) {
        await addDoc(collection(db, 'industries'), { ...ind, createdAt: serverTimestamp() });
      }

      // Seed Marketplace
      const products = [
        { name: "V8 Interface Kernel", price: "$149", category: "UI Kits", status: "Live", rating: 5, sales: 120, isFeatured: true, developer: "Teqbasket Core" }
      ];
      for (const p of products) {
        await addDoc(collection(db, 'marketplace'), { ...p, createdAt: serverTimestamp() });
      }

      // Seed CRM (Customers)
      const sampleCustomers = [
        { name: "Alex Quantum", email: "alex@v8isolates.tech", company: "Quantum Logic", status: "Active", priority: "High", source: "Direct Registry", notes: "Enterprise user interested in V8 mesh scaling.", createdAt: serverTimestamp() },
        { name: "Jordan Byte", email: "jordan@dataflow.io", company: "Byte Continuum", status: "Lead", priority: "Medium", source: "Website Inquiry", notes: "Inquired about AI neural kernels for edge.", createdAt: serverTimestamp() }
      ];
      const customerIds: string[] = [];
      for (const c of sampleCustomers) {
        const docRef = await addDoc(collection(db, 'customers'), { ...c, createdAt: serverTimestamp() });
        customerIds.push(docRef.id);
      }

      // Seed Invoices
      const sampleInvoices = [
        { invoiceNumber: "INV-1021", customerId: customerIds[0] || '1', customerName: "Alex Quantum", amount: "$1,250.00", status: "Paid", issuedDate: "2024-01-15", dueDate: "2024-01-29" },
        { invoiceNumber: "INV-1022", customerId: customerIds[0] || '1', customerName: "Alex Quantum", amount: "$850.00", status: "Overdue", issuedDate: "2024-02-01", dueDate: "2024-02-15" }
      ];
      for (const inv of sampleInvoices) {
        await addDoc(collection(db, 'invoices'), { ...inv, createdAt: serverTimestamp() });
      }

      // Seed Estimates
      const sampleEstimates = [
        { customerId: customerIds[0] || '1', customerName: "Alex Quantum", category: "Neural AI", complexity: "Enterprise Cluster", timeline: "Instant Edge Delivery", estimatedCost: "$18,500 - $25,000", status: "Inquiry", createdAt: serverTimestamp() }
      ];
      for (const est of sampleEstimates) {
        await addDoc(collection(db, 'estimates'), { ...est, createdAt: serverTimestamp() });
      }

      toast({ title: "Infrastructure Mesh Seeded", description: "Estimates, Invoices, CRM nodes, and industry kernels have been successfully initialized." });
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
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">System Configuration</h1>
          <p className="text-muted-foreground">Manage core infrastructure, security protocols, and system health.</p>
        </div>
        <div className="flex gap-3">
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-secondary/10 border-border relative overflow-hidden group">
          <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between relative z-10">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">V8 Isolate CPU</CardTitle>
              <Cpu className="w-4 h-4 text-primary animate-spin" style={{ animationDuration: '3s' }} />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold mb-2">{pulse.toFixed(1)}%</div>
            <Progress value={pulse} className="h-1" />
            <div className="mt-3 flex gap-1 h-4 items-end">
              {[...Array(20)].map((_, i) => (
                <div key={i} className="flex-1 bg-primary/20 rounded-t-sm" style={{ height: `${Math.random() * 100}%` }} />
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-secondary/10 border-border relative overflow-hidden group">
          <div className="absolute inset-0 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between relative z-10">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Global Storage</CardTitle>
              <HardDrive className="w-4 h-4 text-accent" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold mb-2">45.2 GB <span className="text-xs font-normal text-muted-foreground">/ 100 GB</span></div>
            <Progress value={45.2} className="h-1 bg-accent/10" />
            <div className="mt-4 flex items-center gap-2">
               <Activity className="w-3 h-3 text-accent animate-pulse" />
               <span className="text-[10px] font-mono text-muted-foreground">READ/WRITE_ACTIVE</span>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-secondary/10 border-border relative overflow-hidden group">
          <div className="absolute inset-0 bg-green-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between relative z-10">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Mesh Latency</CardTitle>
              <CloudLightning className="w-4 h-4 text-yellow-500" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold mb-2">24ms</div>
            <div className="flex items-center gap-1 text-[10px] text-green-500 font-bold">
              <Zap className="w-3 h-3" /> OPTIMAL PERFORMANCE
            </div>
            <div className="mt-4 p-2 bg-black/20 rounded border border-white/5 font-mono text-[9px] text-muted-foreground">
              EDGE_NODE: LONDON_4 (STABLE)
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="security" className="space-y-6">
        <TabsList className="bg-secondary/30">
          <TabsTrigger value="security" className="gap-2"><ShieldAlert className="w-4 h-4" /> Security</TabsTrigger>
          <TabsTrigger value="payments" className="gap-2"><CreditCard className="w-4 h-4" /> Payments</TabsTrigger>
          <TabsTrigger value="backups" className="gap-2"><Database className="w-4 h-4" /> Backups</TabsTrigger>
          <TabsTrigger value="advanced" className="gap-2"><Terminal className="w-4 h-4" /> Advanced</TabsTrigger>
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
                  <p className="text-xs text-muted-foreground">Require 2FA for all administrator accounts</p>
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

        <TabsContent value="backups">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Database Snapshots</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-background/50 rounded-xl border border-border">
                  <p className="text-sm font-bold">Auto-Backup: Enabled</p>
                  <Button variant="ghost" size="sm" className="gap-2"><RefreshCw className="w-3 h-3" /> Run Manual</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Mesh Maintenance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button variant="destructive" className="w-full h-12 font-bold">Purge All Edge Caches</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
