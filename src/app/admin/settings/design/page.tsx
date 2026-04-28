"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { 
  Palette, 
  Globe, 
  Smartphone, 
  ShieldCheck, 
  Save, 
  RefreshCcw, 
  Search, 
  Share2, 
  Layout as LayoutIcon,
  MousePointer2
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function DesignSettings() {
  const handleSave = () => {
    toast({
      title: "Settings Saved",
      description: "Website configuration has been updated successfully.",
    });
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Site Customization</h1>
          <p className="text-muted-foreground">Manage your website brand, layout, and global configurations.</p>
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
        <TabsList className="bg-secondary/30 w-full justify-start overflow-x-auto h-auto p-1">
          <TabsTrigger value="appearance" className="gap-2 px-4 py-2">
            <Palette className="w-4 h-4" /> Appearance
          </TabsTrigger>
          <TabsTrigger value="layout" className="gap-2 px-4 py-2">
            <LayoutIcon className="w-4 h-4" /> Layout
          </TabsTrigger>
          <TabsTrigger value="branding" className="gap-2 px-4 py-2">
            <Globe className="w-4 h-4" /> Branding
          </TabsTrigger>
          <TabsTrigger value="seo" className="gap-2 px-4 py-2">
            <Search className="w-4 h-4" /> SEO
          </TabsTrigger>
          <TabsTrigger value="social" className="gap-2 px-4 py-2">
            <Share2 className="w-4 h-4" /> Social
          </TabsTrigger>
          <TabsTrigger value="maintenance" className="gap-2 px-4 py-2">
            <ShieldCheck className="w-4 h-4" /> System
          </TabsTrigger>
        </TabsList>

        <TabsContent value="appearance">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>Theme Colors</CardTitle>
                <CardDescription>Configure primary and accent themes.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Primary Color (HSL)</Label>
                  <div className="flex gap-3">
                    <Input defaultValue="216 82% 44%" className="font-code" />
                    <div className="w-10 h-10 rounded-lg bg-primary border border-border shrink-0" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Accent Color (HSL)</Label>
                  <div className="flex gap-3">
                    <Input defaultValue="190 90% 50%" className="font-code" />
                    <div className="w-10 h-10 rounded-lg bg-accent border border-border shrink-0" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>UI Border Radius</Label>
                  <select defaultValue="md" className="w-full h-10 px-3 bg-background border border-border rounded-md text-sm">
                    <option value="none">Sharp (0px)</option>
                    <option value="sm">Small (4px)</option>
                    <option value="md">Medium (12px)</option>
                    <option value="lg">Large (24px)</option>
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
                <div className="flex items-center justify-between p-3 bg-background/50 rounded-lg border border-border mt-4">
                  <div className="space-y-0.5">
                    <Label>Subpixel Antialiasing</Label>
                    <p className="text-[10px] text-muted-foreground uppercase">Improved font rendering</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="layout">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>Navigation</CardTitle>
                <CardDescription>Header and menu behavior.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Sticky Header</Label>
                    <p className="text-xs text-muted-foreground">Header follows scroll position</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Glassmorphism Effect</Label>
                    <p className="text-xs text-muted-foreground">Blurred background on navbar</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="space-y-2">
                  <Label>Navbar Style</Label>
                  <select className="w-full h-10 px-3 bg-background border border-border rounded-md text-sm">
                    <option>Centered Links</option>
                    <option>Right Aligned</option>
                    <option>Minimalist (Icon Only)</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>Interactive Elements</CardTitle>
                <CardDescription>UX and animation preferences.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Page Transitions</Label>
                    <p className="text-xs text-muted-foreground">Smooth fade animations between routes</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Hover Scaling</Label>
                    <p className="text-xs text-muted-foreground">Interactive scale effect on cards</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <MousePointer2 className="w-3 h-3" /> Custom Cursor
                  </Label>
                  <select className="w-full h-10 px-3 bg-background border border-border rounded-md text-sm">
                    <option>Default System</option>
                    <option>Inverted Dot</option>
                    <option>Brand Glow</option>
                  </select>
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
                  <Label>Main Logo</Label>
                  <div className="h-40 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center bg-background/50 hover:bg-background transition-colors cursor-pointer">
                    <Globe className="w-8 h-8 text-muted-foreground mb-2" />
                    <span className="text-xs text-muted-foreground text-center px-4">Click to upload SVG or PNG<br/>Recommended 200x50px</span>
                  </div>
                </div>
                <div className="space-y-4">
                  <Label>Favicon</Label>
                  <div className="h-40 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center bg-background/50 hover:bg-background transition-colors cursor-pointer">
                    <Smartphone className="w-8 h-8 text-muted-foreground mb-2" />
                    <span className="text-xs text-muted-foreground text-center px-4">Click to upload ICO or PNG<br/>Recommended 32x32px</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seo">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Global SEO Settings</CardTitle>
              <CardDescription>Optimize your site for search engines.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Default Site Title</Label>
                <Input defaultValue="Teqbasket Solutions | Innovating Tomorrow" />
              </div>
              <div className="space-y-2">
                <Label>Default Meta Description</Label>
                <Textarea 
                  defaultValue="Custom software development, cloud solutions, and digital product marketplace for the new generation." 
                  className="min-h-[100px]"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Google Analytics ID</Label>
                  <Input placeholder="G-XXXXXXXXXX" />
                </div>
                <div className="space-y-2">
                  <Label>Robots Policy</Label>
                  <select className="w-full h-10 px-3 bg-background border border-border rounded-md text-sm">
                    <option>Index, Follow (Default)</option>
                    <option>No-Index, No-Follow</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="social">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Social Media Integration</CardTitle>
              <CardDescription>Manage your public social profiles.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Twitter / X Profile</Label>
                  <Input defaultValue="https://twitter.com/teqbasket" />
                </div>
                <div className="space-y-2">
                  <Label>LinkedIn Company Page</Label>
                  <Input defaultValue="https://linkedin.com/company/teqbasket" />
                </div>
                <div className="space-y-2">
                  <Label>GitHub Organization</Label>
                  <Input defaultValue="https://github.com/teqbasket" />
                </div>
                <div className="space-y-2">
                  <Label>Instagram Profile</Label>
                  <Input placeholder="https://instagram.com/..." />
                </div>
              </div>
              <div className="pt-4 border-t border-border mt-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Show Social Feed</Label>
                    <p className="text-xs text-muted-foreground">Display latest updates in the home page footer</p>
                  </div>
                  <Switch />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maintenance">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>System & Safety</CardTitle>
              <CardDescription>Control public site accessibility and safety.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-background/50 rounded-xl border border-border">
                <div className="space-y-1">
                  <h4 className="font-bold">Maintenance Mode</h4>
                  <p className="text-sm text-muted-foreground">Show a static "Under Construction" page to visitors.</p>
                </div>
                <Switch />
              </div>

              <div className="flex items-center justify-between p-4 bg-background/50 rounded-xl border border-border">
                <div className="space-y-1">
                  <h4 className="font-bold">Developer Overlay</h4>
                  <p className="text-sm text-muted-foreground">Show tech stack info and debug console.</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="space-y-2">
                <Label>Custom Maintenance Message</Label>
                <Textarea 
                  className="min-h-[100px]"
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
