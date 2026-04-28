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
  ShieldCheck
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function EmailSettings() {
  const handleSave = () => {
    toast({
      title: "Email Settings Updated",
      description: "Communication protocols and templates have been saved.",
    });
  };

  const handleTestEmail = () => {
    toast({
      title: "Test Email Sent",
      description: "Check your inbox for a verification message.",
    });
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Email Configuration</h1>
          <p className="text-muted-foreground">Manage SMTP settings and automated notification templates.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleTestEmail} className="gap-2">
            <Send className="w-4 h-4" /> Send Test
          </Button>
          <Button onClick={handleSave} className="bg-primary gap-2">
            <Save className="w-4 h-4" /> Save Settings
          </Button>
        </div>
      </div>

      <Tabs defaultValue="server" className="space-y-6">
        <TabsList className="bg-secondary/30">
          <TabsTrigger value="server" className="gap-2">
            <Settings2 className="w-4 h-4" /> SMTP Server
          </TabsTrigger>
          <TabsTrigger value="templates" className="gap-2">
            <FileText className="w-4 h-4" /> Templates
          </TabsTrigger>
          <TabsTrigger value="logs" className="gap-2">
            <History className="w-4 h-4" /> Delivery Logs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="server">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>SMTP Configuration</CardTitle>
                <CardDescription>Configure your outgoing mail server details.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label>Host</Label>
                    <Input defaultValue="smtp.teqbasket.com" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Port</Label>
                      <Input defaultValue="587" />
                    </div>
                    <div className="space-y-2">
                      <Label>Encryption</Label>
                      <select className="w-full h-10 px-3 bg-background border border-border rounded-md text-sm">
                        <option>TLS / STARTTLS</option>
                        <option>SSL</option>
                        <option>None</option>
                      </select>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>Authentication</CardTitle>
                <CardDescription>Security credentials for the mail server.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Username</Label>
                  <Input defaultValue="notifications@teqbasket.com" />
                </div>
                <div className="space-y-2">
                  <Label>Password</Label>
                  <Input type="password" defaultValue="••••••••••••" />
                </div>
                <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                  <ShieldCheck className="w-4 h-4 text-green-500" />
                  <span className="text-xs text-green-500 font-medium">Connection verified & secure</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="templates">
          <div className="space-y-6">
            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>Welcome Email Template</CardTitle>
                <CardDescription>Sent to new clients upon registration.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Subject Line</Label>
                  <Input defaultValue="Welcome to Teqbasket Solutions - Let's Innovate!" />
                </div>
                <div className="space-y-2">
                  <Label>Email Content (HTML Supported)</Label>
                  <Textarea 
                    className="min-h-[200px] font-code text-xs" 
                    defaultValue={`<div style="font-family: sans-serif;">
  <h1>Hello {{name}}!</h1>
  <p>We're thrilled to have you onboard at Teqbasket.</p>
  <p>Your journey to digital excellence starts here.</p>
  <a href="{{login_url}}" style="background: #1466CC; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Access Dashboard</a>
</div>`} 
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>Project Milestone Alert</CardTitle>
                <CardDescription>Notification for phase completion.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Subject Line</Label>
                  <Input defaultValue="Project Update: {{milestone_name}} Completed" />
                </div>
                <div className="space-y-2">
                  <Label>Email Content</Label>
                  <Textarea className="min-h-[150px]" defaultValue="Hi {{name}}, we've successfully reached a new milestone in your project: {{milestone_name}}. You can review the deliverables in your client portal." />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="logs">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Recent Delivery Status</CardTitle>
              <CardDescription>Real-time log of outgoing communications.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { recipient: "john.doe@example.com", template: "Welcome Email", status: "Delivered", time: "2 mins ago" },
                  { recipient: "admin@startup-x.io", template: "Milestone Alert", status: "Delivered", time: "1 hour ago" },
                  { recipient: "billing@corp-z.com", template: "Invoice Receipt", status: "Failed", time: "3 hours ago", error: "Invalid Recipient" },
                  { recipient: "jane.smith@tech.co", template: "Welcome Email", status: "Delivered", time: "5 hours ago" },
                ].map((log, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-background/50 rounded-lg border border-border">
                    <div className="flex gap-4">
                      <div className={`p-2 rounded-lg ${log.status === 'Failed' ? 'bg-destructive/10 text-destructive' : 'bg-green-500/10 text-green-500'}`}>
                        <Mail className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">{log.recipient}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">{log.template}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 justify-end">
                        {log.status === 'Delivered' ? <CheckCircle2 className="w-3 h-3 text-green-500" /> : <AlertCircle className="w-3 h-3 text-destructive" />}
                        <span className={`text-xs font-medium ${log.status === 'Failed' ? 'text-destructive' : 'text-green-500'}`}>{log.status}</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground">{log.time}</p>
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