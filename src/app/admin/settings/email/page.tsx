"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { 
  Mail, 
  Send, 
  Settings2, 
  FileText, 
  History, 
  CheckCircle2, 
  AlertCircle,
  Save,
  ShieldCheck,
  Zap,
  CreditCard,
  LifeBuoy,
  ShieldAlert
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function EmailSettings() {
  const handleSave = () => {
    toast({
      title: "Protocol Synchronized",
      description: "Communication templates have been propagated to the global mesh.",
    });
  };

  const handleTestEmail = () => {
    toast({
      title: "Test Node Sent",
      description: "Verification packet dispatched to your registered inbox.",
    });
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Email Configuration</h1>
          <p className="text-muted-foreground">Manage SMTP tunnels and automated neural notification templates.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleTestEmail} className="gap-2 border-primary/20 hover:bg-primary/5">
            <Send className="w-4 h-4" /> Send Test Node
          </Button>
          <Button onClick={handleSave} className="bg-primary gap-2 min-w-[140px] shadow-lg shadow-primary/20">
            <Save className="w-4 h-4" /> Propagate Changes
          </Button>
        </div>
      </div>

      <Tabs defaultValue="server" className="space-y-6">
        <div className="bg-secondary/30 rounded-xl p-1">
          <TabsList className="bg-transparent w-full justify-start h-auto flex-nowrap">
            <TabsTrigger value="server" className="gap-2 py-2.5">
              <Settings2 className="w-4 h-4" /> SMTP Tunnels
            </TabsTrigger>
            <TabsTrigger value="templates" className="gap-2 py-2.5">
              <FileText className="w-4 h-4" /> Template Registry
            </TabsTrigger>
            <TabsTrigger value="logs" className="gap-2 py-2.5">
              <History className="w-4 h-4" /> Delivery Telemetry
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="server" className="animate-in fade-in-50 duration-500">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>Tunnel Configuration</CardTitle>
                <CardDescription>Establish your primary outgoing mail node.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Relay Host</Label>
                    <Input defaultValue="smtp.teqbasket.com" className="bg-background/50 border-white/5" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Port Node</Label>
                      <Input defaultValue="587" className="bg-background/50 border-white/5" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Encryption Protocol</Label>
                      <select className="w-full h-10 px-3 bg-background/50 border border-white/5 rounded-md text-sm">
                        <option>TLS / STARTTLS</option>
                        <option>SSL</option>
                        <option>NONE_UNSECURE</option>
                      </select>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>Mesh Authentication</CardTitle>
                <CardDescription>Security credentials for tunnel access.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Identity ID</Label>
                  <Input defaultValue="notifications@teqbasket.com" className="bg-background/50 border-white/5" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Access Key</Label>
                  <Input type="password" defaultValue="••••••••••••" className="bg-background/50 border-white/5" />
                </div>
                <div className="flex items-center gap-3 p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                  <ShieldCheck className="w-5 h-5 text-green-500" />
                  <span className="text-xs text-green-500 font-bold uppercase tracking-wider">Tunnel Connection Verified</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="templates" className="animate-in fade-in-50 duration-500">
          <div className="grid gap-8">
            <Card className="bg-secondary/10 border-border overflow-hidden">
              <CardHeader className="bg-primary/5 border-b border-white/5 py-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Zap className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Welcome Handshake</CardTitle>
                    <CardDescription className="text-xs">Sent upon new node registration.</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Subject Protocol</Label>
                  <Input defaultValue="Welcome to Teqbasket Solutions - Initialization Complete" className="bg-background/50 border-white/5" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">HTML Mesh Content</Label>
                  <Textarea 
                    className="min-h-[150px] font-mono text-[10px] bg-background/50 border-white/5 leading-relaxed" 
                    defaultValue={`<div style="font-family: sans-serif; background: #050608; color: white; padding: 40px;">
  <h1 style="color: #1466CC;">Initialization Complete, {{name}}.</h1>
  <p>Your identity node has been established in the Teqbasket V8 Mesh.</p>
  <div style="padding: 20px; border: 1px solid #333; border-radius: 12px; margin: 20px 0;">
    <p>Temporary Passcode: <strong>{{passcode}}</strong></p>
  </div>
  <a href="{{setup_url}}" style="background: #1466CC; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">Initialize Terminal</a>
</div>`} 
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/10 border-border overflow-hidden">
              <CardHeader className="bg-accent/5 border-b border-white/5 py-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-accent/10 rounded-lg">
                    <CreditCard className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <CardTitle>Invoice Propagation Alert</CardTitle>
                    <CardDescription className="text-xs">Financial liability node generated.</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Subject Protocol</Label>
                  <Input defaultValue="Financial Update: Invoice {{invoice_number}} Generated" className="bg-background/50 border-white/5" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">HTML Mesh Content</Label>
                  <Textarea 
                    className="min-h-[150px] font-mono text-[10px] bg-background/50 border-white/5 leading-relaxed" 
                    defaultValue={`<div style="font-family: sans-serif; color: #eee; background: #000; padding: 30px;">
  <h2 style="color: #0CD1F7;">Invoice Propagation</h2>
  <p>A new financial liability node has been mapped to your account.</p>
  <p>Amount: <strong>{{amount}}</strong></p>
  <p>Due Date: {{due_date}}</p>
  <a href="{{portal_url}}" style="color: #0CD1F7; font-weight: bold;">Sync Payment Mesh →</a>
</div>`} 
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/10 border-border overflow-hidden">
              <CardHeader className="bg-indigo-500/5 border-b border-white/5 py-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-500/10 rounded-lg">
                    <LifeBuoy className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div>
                    <CardTitle>Support Handshake Synapse</CardTitle>
                    <CardDescription className="text-xs">Initial support node received.</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Subject Protocol</Label>
                  <Input defaultValue="Support Mesh: Ticket #{{ticket_id}} Received" className="bg-background/50 border-white/5" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">HTML Mesh Content</Label>
                  <Textarea 
                    className="min-h-[150px] font-mono text-[10px] bg-background/50 border-white/5 leading-relaxed" 
                    defaultValue={`<div style="color: #aaa; font-family: monospace; padding: 20px;">
  <p style="color: #818cf8;">> HANDSHAKE_INITIATED</p>
  <p>> Your inquiry has been queued for architectural review.</p>
  <p>> Status: AWAITING_ALLOCATION</p>
  <p>> Subject: {{subject}}</p>
  <br/>
  <p>A lead architect will synchronize with this node shortly.</p>
</div>`} 
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/10 border-border overflow-hidden">
              <CardHeader className="bg-red-500/5 border-b border-white/5 py-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-500/10 rounded-lg">
                    <ShieldAlert className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <CardTitle>Security Protocol Breach</CardTitle>
                    <CardDescription className="text-xs">Sent on suspicious access attempts.</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Subject Protocol</Label>
                  <Input defaultValue="SECURITY ALERT: Unauthorized Handshake Attempt" className="bg-background/50 border-white/5" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">HTML Mesh Content</Label>
                  <Textarea 
                    className="min-h-[150px] font-mono text-[10px] bg-background/50 border-white/5 leading-relaxed" 
                    defaultValue={`<div style="background: #2a0000; color: #ff5555; padding: 30px; border: 2px solid #ff0000;">
  <h1 style="margin: 0;">BREACH_DETECTED</h1>
  <p>The V8 Security Mesh has blocked an unauthorized handshake attempt.</p>
  <div style="background: rgba(0,0,0,0.5); padding: 15px; margin: 20px 0;">
    <p>Location: {{location}}</p>
    <p>IP_Node: {{ip_address}}</p>
    <p>Timestamp: {{timestamp}}</p>
  </div>
  <p>If this was not you, please terminate your sessions immediately.</p>
</div>`} 
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="logs" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Recent Delivery Telemetry</CardTitle>
              <CardDescription>Real-time log of planetary edge communications.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { recipient: "ceo@fintech-node.io", template: "Invoice Propagation", status: "Propagated", time: "14ms ago" },
                  { recipient: "admin@global-mesh.com", template: "Security Breach", status: "BLOCKED", time: "2m ago", alert: true },
                  { recipient: "dev-lead@startup-v8.io", template: "Welcome Handshake", status: "Propagated", time: "45m ago" },
                  { recipient: "billing@enterprise.inc", template: "Invoice Propagation", status: "Propagated", time: "1h ago" },
                ].map((log, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-background/50 rounded-xl border border-white/5 hover:bg-white/5 transition-colors">
                    <div className="flex gap-4">
                      <div className={`p-2.5 rounded-lg ${log.alert ? 'bg-red-500/10 text-red-500' : 'bg-primary/10 text-primary'}`}>
                        <Mail className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold tracking-tight">{log.recipient}</p>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{log.template}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1.5 justify-end">
                        <div className={`w-1.5 h-1.5 rounded-full ${log.alert ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`} />
                        <span className={`text-[10px] font-bold uppercase tracking-widest ${log.alert ? 'text-red-500' : 'text-green-500'}`}>{log.status}</span>
                      </div>
                      <p className="text-[10px] font-mono text-muted-foreground/60">{log.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}