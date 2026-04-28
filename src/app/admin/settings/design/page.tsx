"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Palette, Globe, Smartphone, ShieldCheck, Save, RefreshCcw } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function DesignSettings() {
  const handleSave = () => {
    toast({
      title: "Settings Saved",
      description: "Website appearance has been updated successfully.",
    });
  };

  return (
    <div className="p-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Site Customization</h1>
          <p className="text-muted-foreground">Manage your website brand, colors, and layout settings.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2">
            <RefreshCcw className="w-4 h-4" /> Reset
          </Button>
          <Button onClick={handleSave} className="bg-primary gap-2">
            <Save className="w-4 h-4" /> Save Changes
          </Button>
        </div>
      </div>

      <Tabs defaultValue="appearance" className="space-y-6">
        <TabsList className="bg-secondary/30">
          <TabsTrigger value="appearance" className="gap-2">
            <Palette className="w-4 h-4" /> Appearance
          </TabsTrigger>
          <TabsTrigger value="branding" className="gap-2">
            <Globe className="w-4 h-4" /> Branding
          </TabsTrigger>
          <TabsTrigger value="maintenance" className="gap-2">
            <ShieldCheck className="w-4 h-4" /> Maintenance
          </TabsTrigger>
        </TabsList>

        <TabsContent value="appearance">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>Brand Colors</CardTitle>
                <CardDescription>Configure primary and accent themes.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Primary Color</Label>
                  <div className="flex gap-3">
                    <Input defaultValue="#1466CC" className="font-code" />
                    <div className="w-10 h-10 rounded-lg bg-[#1466CC] border border-border shrink-0" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Accent Color</Label>
                  <div className="flex gap-3">
                    <Input defaultValue="#0CD1F7" className="font-code" />
                    <div className="w-10 h-10 rounded-lg bg-[#0CD1F7] border border-border shrink-0" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Background Type</Label>
                  <select className="w-full h-10 px-3 bg-background border border-border rounded-md text-sm">
                    <option>Solid Graphite</option>
                    <option>Gradient Flow</option>
                    <option>Mesh Texture</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>Typography</CardTitle>
                <CardDescription>Fonts for headings and content.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Headline Font</Label>
                  <Input defaultValue="Space Grotesk" />
                </div>
                <div className="space-y-2">
                  <Label>Body Font</Label>
                  <Input defaultValue="Inter" />
                </div>
                <div className="space-y-2">
                  <Label>Code Snippet Font</Label>
                  <Input defaultValue="Source Code Pro" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="branding">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Logo & Assets</CardTitle>
              <CardDescription>Upload your brand identifiers.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <Label>Main Logo (Dark Theme)</Label>
                  <div className="h-40 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center bg-background/50 hover:bg-background transition-colors cursor-pointer">
                    <Globe className="w-8 h-8 text-muted-foreground mb-2" />
                    <span className="text-xs text-muted-foreground">Click to upload SVG or PNG</span>
                  </div>
                </div>
                <div className="space-y-4">
                  <Label>Favicon</Label>
                  <div className="h-40 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center bg-background/50 hover:bg-background transition-colors cursor-pointer">
                    <Smartphone className="w-8 h-8 text-muted-foreground mb-2" />
                    <span className="text-xs text-muted-foreground">Click to upload ICO or PNG</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maintenance">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>System Modes</CardTitle>
              <CardDescription>Control public site accessibility.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-background/50 rounded-xl border border-border">
                <div className="space-y-1">
                  <h4 className="font-bold">Maintenance Mode</h4>
                  <p className="text-sm text-muted-foreground">Redirect users to a maintenance page during updates.</p>
                </div>
                <Switch />
              </div>

              <div className="flex items-center justify-between p-4 bg-background/50 rounded-xl border border-border">
                <div className="space-y-1">
                  <h4 className="font-bold">Developer Console</h4>
                  <p className="text-sm text-muted-foreground">Enable debug mode and tech-stack info overlay.</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="space-y-2">
                <Label>Maintenance Message</Label>
                <textarea 
                  className="w-full p-4 bg-background border border-border rounded-lg text-sm min-h-[100px]"
                  placeholder="We are currently upgrading our systems. Please check back in a few hours."
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}