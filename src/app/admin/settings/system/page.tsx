"use client";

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
  Activity, 
  HardDrive, 
  CloudLightning,
  RefreshCw,
  Lock,
  Terminal,
  Zap,
  Save
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function SystemSettings() {
  const handleBackup = () => {
    toast({
      title: "Backup Initiated",
      description: "Database snapshot is being uploaded to cloud storage.",
    });
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">System Configuration</h1>
          <p className="text-muted-foreground">Manage core infrastructure, security protocols, and system health.</p>
        </div>
        <Button className="bg-primary gap-2">
          <Save className="w-4 h-4" /> Save All Changes
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <Card className="bg-secondary/10 border-border">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase">CPU Usage</CardTitle>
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
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Storage</CardTitle>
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
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase">API Latency</CardTitle>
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
        <TabsList className="bg-secondary/30">
          <TabsTrigger value="security" className="gap-2">
            <ShieldAlert className="w-4 h-4" /> Security
          </TabsTrigger>
          <TabsTrigger value="backups" className="gap-2">
            <Database className="w-4 h-4" /> Backups
          </TabsTrigger>
          <TabsTrigger value="advanced" className="gap-2">
            <Terminal className="w-4 h-4" /> Advanced
          </TabsTrigger>
        </TabsList>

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
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Session Timeout (mins)</Label>
                    <p className="text-xs text-muted-foreground">Auto-logout after period of inactivity</p>
                  </div>
                  <Input type="number" defaultValue="30" className="w-20" />
                </div>
                <div className="space-y-2 pt-4 border-t border-border">
                  <Label>Whitelisted IP Addresses</Label>
                  <Input placeholder="e.g., 192.168.1.1, 10.0.0.1" />
                  <p className="text-[10px] text-muted-foreground">Allow access only from these specific IPs.</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>API Keys</CardTitle>
                <CardDescription>Manage third-party service integration keys.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Firebase Project Secret</Label>
                  <div className="flex gap-2">
                    <Input type="password" value="••••••••••••••••••••••••" readOnly />
                    <Button variant="outline" size="icon"><RefreshCw className="w-4 h-4" /></Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Genkit Provider API</Label>
                  <div className="flex gap-2">
                    <Input type="password" value="••••••••••••••••••••••••" readOnly />
                    <Button variant="outline" size="icon"><RefreshCw className="w-4 h-4" /></Button>
                  </div>
                </div>
                <div className="p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-xl mt-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Lock className="w-4 h-4 text-yellow-500" />
                    <span className="text-xs font-bold text-yellow-500">Security Recommendation</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground">API keys should be rotated every 90 days. Last rotation: 124 days ago.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="backups">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Database Snapshots</CardTitle>
                  <CardDescription>Manage automated and manual backups of Firestore data.</CardDescription>
                </div>
                <Button onClick={handleBackup} className="gap-2">
                  <RefreshCw className="w-4 h-4" /> Create Manual Backup
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: "weekly-full-snap-01", size: "1.2 GB", date: "May 20, 2024", type: "Auto" },
                  { name: "manual-pre-update-v2", size: "840 MB", date: "May 18, 2024", type: "Manual" },
                  { name: "weekly-full-snap-02", size: "1.1 GB", date: "May 13, 2024", type: "Auto" },
                ].map((backup, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-background/50 rounded-xl border border-border">
                    <div className="flex items-center gap-4">
                      <Database className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-bold">{backup.name}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">{backup.date} • {backup.size}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm">Download</Button>
                      <Button variant="ghost" size="sm" className="text-destructive">Delete</Button>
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
              <div className="flex items-center justify-between p-4 border border-border rounded-xl">
                <div className="space-y-1">
                  <h4 className="font-bold">Clear System Cache</h4>
                  <p className="text-sm text-muted-foreground">Invalidate all Redis and CDN cached resources.</p>
                </div>
                <Button variant="destructive">Purge All</Button>
              </div>
              <div className="flex items-center justify-between p-4 border border-border rounded-xl">
                <div className="space-y-1">
                  <h4 className="font-bold">Re-index Search Engine</h4>
                  <p className="text-sm text-muted-foreground">Force a full re-index of services and marketplace assets.</p>
                </div>
                <Button variant="secondary">Re-index</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}