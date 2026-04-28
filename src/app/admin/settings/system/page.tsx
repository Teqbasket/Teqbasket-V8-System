
"use client";

import { useState, useEffect, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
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
  Webhook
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
  
  const settingsDocRef = useMemo(() => {
    if (!db) return null;
    return doc(db, "settings", "system");
  }, [db]);

  const { data: remoteSettings, loading: docLoading } = useDoc(settingsDocRef);

  const [settings, setSettings] = useState(DEFAULT_SYSTEM_SETTINGS);
  const [saving, setSaving] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  const [purging, setPurging] = useState(false);
  const [indexing, setIndexing] = useState(false);

  useEffect(() => {
    if (remoteSettings) {
      setSettings(prev => ({ ...prev, ...remoteSettings }));
    }
  }, [remoteSettings]);

  const handleSave = () => {
    if (!settingsDocRef) {
      toast({
        title: "Connection Error",
        description: "Database connection not ready.",
        variant: "destructive"
      });
      return;
    }

    setSaving(true);
    const data = {
      ...settings,
      updatedAt: serverTimestamp()
    };

    setDoc(settingsDocRef, data, { merge: true })
      .then(() => {
        toast({ 
          title: "System Configuration Saved", 
          description: "Security and integration settings have been updated successfully." 
        });
      })
      .catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: settingsDocRef.path,
          operation: 'update',
          requestResourceData: data
        }));
      })
      .finally(() => setSaving(false));
  };

  const handleBackup = () => {
    setBackingUp(true);
    setTimeout(() => {
      setBackingUp(false);
      toast({
        title: "Backup Success",
        description: "A new system snapshot has been stored securely.",
      });
    }, 2000);
  };

  const handlePurge = () => {
    setPurging(true);
    setTimeout(() => {
      setPurging(false);
      toast({ title: "Cache Purged", description: "Global CDN and local caches invalidated." });
    }, 1500);
  };

  const handleReindex = () => {
    setIndexing(true);
    setTimeout(() => {
      setIndexing(false);
      toast({ title: "Re-indexing Complete", description: "Search engine updated with latest data." });
    }, 2500);
  };

  if (docLoading && db) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <p className="text-muted-foreground animate-pulse">Synchronizing system config...</p>
        </div>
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
        <Button onClick={handleSave} disabled={saving} className="bg-primary gap-2 min-w-[160px]">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? "Saving..." : "Save All Changes"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-secondary/10 border-border">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">CPU Usage</CardTitle>
              <Cpu className="w-4 h-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold mb-2">12.4%</div>
            <Progress value={12.4} className="h-1" />
          </CardContent>
        </Card>
        <Card className="bg-secondary/10 border-border">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Storage</CardTitle>
              <HardDrive className="w-4 h-4 text-accent" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold mb-2">45.2 GB <span className="text-xs font-normal text-muted-foreground">/ 100 GB</span></div>
            <Progress value={45.2} className="h-1" />
          </CardContent>
        </Card>
        <Card className="bg-secondary/10 border-border">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">API Latency</CardTitle>
              <CloudLightning className="w-4 h-4 text-yellow-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold mb-2">24ms</div>
            <div className="flex items-center gap-1 text-[10px] text-green-500 font-bold">
              <Zap className="w-3 h-3" /> OPTIMAL PERFORMANCE
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="security" className="space-y-6">
        <div className="bg-secondary/30 rounded-lg p-1">
          <TabsList className="bg-transparent w-full justify-start overflow-x-auto h-auto flex-nowrap">
            <TabsTrigger value="security" className="gap-2 px-4 py-2 shrink-0">
              <ShieldAlert className="w-4 h-4" /> Security
            </TabsTrigger>
            <TabsTrigger value="payments" className="gap-2 px-4 py-2 shrink-0">
              <CreditCard className="w-4 h-4" /> Payments
            </TabsTrigger>
            <TabsTrigger value="backups" className="gap-2 px-4 py-2 shrink-0">
              <Database className="w-4 h-4" /> Backups
            </TabsTrigger>
            <TabsTrigger value="advanced" className="gap-2 px-4 py-2 shrink-0">
              <Terminal className="w-4 h-4" /> Advanced
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="security">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>Access Control</CardTitle>
                <CardDescription>Configure user session and authentication rules.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-xs text-muted-foreground">Require 2FA for all administrator accounts</p>
                  </div>
                  <Switch 
                    checked={settings.twoFactorAuth} 
                    onCheckedChange={(val) => setSettings({...settings, twoFactorAuth: val})} 
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Session Timeout (mins)</Label>
                    <p className="text-xs text-muted-foreground">Auto-logout after period of inactivity</p>
                  </div>
                  <Input 
                    type="number" 
                    value={settings.sessionTimeout} 
                    onChange={(e) => setSettings({...settings, sessionTimeout: e.target.value})}
                    className="w-24 bg-background" 
                  />
                </div>
                <div className="space-y-2 pt-4 border-t border-border">
                  <Label>Whitelisted IP Addresses</Label>
                  <Input 
                    placeholder="e.g., 192.168.1.1, 10.0.0.1" 
                    value={settings.whitelistedIps}
                    onChange={(e) => setSettings({...settings, whitelistedIps: e.target.value})}
                    className="bg-background"
                  />
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Allow access only from these specific IPs</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>System API Keys</CardTitle>
                <CardDescription>Manage internal service integration keys.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Firebase Project Secret</Label>
                  <Input 
                    type="password" 
                    value={settings.firebaseSecret} 
                    onChange={(e) => setSettings({...settings, firebaseSecret: e.target.value})}
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Genkit Provider API</Label>
                  <Input 
                    type="password" 
                    value={settings.genkitSecret} 
                    onChange={(e) => setSettings({...settings, genkitSecret: e.target.value})}
                    className="bg-background"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="payments">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>Stripe API Credentials</CardTitle>
                <CardDescription>Configure your Stripe gateway keys.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Publishable Key</Label>
                  <Input 
                    placeholder="pk_test_..." 
                    value={settings.stripePublishableKey}
                    onChange={(e) => setSettings({...settings, stripePublishableKey: e.target.value})}
                    className="bg-background font-mono text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Secret Key</Label>
                  <Input 
                    type="password"
                    placeholder="sk_test_..." 
                    value={settings.stripeSecretKey}
                    onChange={(e) => setSettings({...settings, stripeSecretKey: e.target.value})}
                    className="bg-background font-mono text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><Webhook className="w-3 h-3" /> Webhook Secret</Label>
                  <Input 
                    type="password"
                    placeholder="whsec_..." 
                    value={settings.stripeWebhookSecret}
                    onChange={(e) => setSettings({...settings, stripeWebhookSecret: e.target.value})}
                    className="bg-background font-mono text-xs"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>Transaction Settings</CardTitle>
                <CardDescription>Global payment behavior and environment.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><DollarSign className="w-3 h-3" /> Default Currency</Label>
                  <select 
                    value={settings.stripeCurrency}
                    onChange={(e) => setSettings({...settings, stripeCurrency: e.target.value})}
                    className="w-full h-10 px-3 bg-background border border-border rounded-md text-sm"
                  >
                    <option value="CAD">CAD - Canadian Dollar</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                    <option value="INR">INR - Indian Rupee</option>
                  </select>
                </div>
                
                <div className="space-y-2 pt-4 border-t border-border">
                  <Label>Environment Mode</Label>
                  <div className="flex gap-2">
                    <Button 
                      type="button"
                      variant={settings.stripeMode === 'Test' ? 'default' : 'outline'}
                      className="flex-1"
                      onClick={() => setSettings({...settings, stripeMode: 'Test'})}
                    >
                      Test Mode
                    </Button>
                    <Button 
                      type="button"
                      variant={settings.stripeMode === 'Live' ? 'destructive' : 'outline'}
                      className="flex-1"
                      onClick={() => setSettings({...settings, stripeMode: 'Live'})}
                    >
                      Live Mode
                    </Button>
                  </div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-2">
                    {settings.stripeMode === 'Live' 
                      ? "⚠️ Warning: Live mode uses real transactions." 
                      : "Using Stripe Sandbox for development."}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="backups">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle>Database Snapshots</CardTitle>
                  <CardDescription>Manage automated and manual backups of Firestore data.</CardDescription>
                </div>
                <Button onClick={handleBackup} disabled={backingUp} className="gap-2">
                  {backingUp ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                  {backingUp ? "Processing Snapshot..." : "Create Manual Backup"}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { id: "1", name: "weekly-full-snap-01", size: "1.2 GB", date: "May 20, 2024", type: "Auto" },
                  { id: "2", name: "manual-pre-update-v2", size: "840 MB", date: "May 18, 2024", type: "Manual" },
                  { id: "3", name: "weekly-full-snap-02", size: "1.1 GB", date: "May 13, 2024", type: "Auto" },
                ].map((backup) => (
                  <div key={backup.id} className="flex items-center justify-between p-4 bg-background/50 rounded-xl border border-border">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-secondary rounded-lg">
                        <Database className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">{backup.name}</p>
                        <p className="text-[10px] text-muted-foreground uppercase font-medium tracking-wider">{backup.date} • {backup.size} • {backup.type}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" className="gap-2 h-8"><Download className="w-3 h-3" /> Download</Button>
                      <Button variant="ghost" size="sm" className="text-destructive h-8 gap-2 hover:bg-destructive/10"><Trash2 className="w-3 h-3" /> Delete</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>System Maintenance</CardTitle>
              <CardDescription>Critical system operations and cache management.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-5 border border-border rounded-xl bg-background/50 gap-4">
                <div className="space-y-1">
                  <h4 className="font-bold">Clear System Cache</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">Invalidate all Redis and global CDN cached resources for immediate updates.</p>
                </div>
                <Button variant="destructive" onClick={handlePurge} disabled={purging} className="min-w-[140px]">
                  {purging ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {purging ? "Purging..." : "Purge All Cache"}
                </Button>
              </div>
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-5 border border-border rounded-xl bg-background/50 gap-4">
                <div className="space-y-1">
                  <h4 className="font-bold">Re-index Search Engine</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">Force a full re-index of the services catalog and marketplace assets.</p>
                </div>
                <Button variant="secondary" onClick={handleReindex} disabled={indexing} className="min-w-[140px]">
                  {indexing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {indexing ? "Indexing..." : "Re-index All"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
