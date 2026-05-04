"use client";

import { useState, useEffect, useMemo } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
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
  MousePointer2,
  Loader2,
  Image as ImageIcon,
  AlertTriangle,
  Zap
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/error-emitter';

const DEFAULT_SETTINGS = {
  primaryColor: "216 82% 44%",
  accentColor: "190 90% 50%",
  borderRadius: "md",
  headlineFont: "Space Grotesk",
  bodyFont: "Inter",
  stickyHeader: true,
  glassmorphism: true,
  navbarStyle: "Centered Links",
  pageTransitions: true,
  hoverScaling: true,
  customCursor: "Default System",
  siteTitle: "Teqbasket Solutions | Innovating Tomorrow",
  metaDescription: "Custom software development, cloud solutions, and digital product marketplace for the new generation.",
  logoUrl: "",
  faviconUrl: "",
  analyticsId: "",
  robotsPolicy: "Index, Follow (Default)",
  twitterLink: "https://twitter.com/teqbasket",
  linkedinLink: "https://linkedin.com/company/teqbasket",
  githubLink: "https://github.com/teqbasket",
  instagramLink: "",
  showSocialFeed: false,
  maintenanceMode: false,
  developerOverlay: true,
  maintenanceMessage: ""
};

export default function DesignSettings() {
  const db = useFirestore();
  
  const settingsDocRef = useMemoFirebase(() => {
    return db ? doc(db, "settings", "design") : null;
  }, [db]);

  const { data: remoteSettings, isLoading: loading } = useDoc(settingsDocRef);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    if (remoteSettings) {
      setSettings((prev) => ({ ...prev, ...remoteSettings }));
    }
  }, [remoteSettings]);

  const handleSave = () => {
    if (!settingsDocRef) {
      toast({
        title: "Connection Error",
        description: "Database connection not established. Please refresh.",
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
        setSaving(false);
        toast({
          title: "Settings Saved",
          description: "Website configuration has been updated successfully.",
        });
      })
      .catch(async (e) => {
        setSaving(false);
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: settingsDocRef.path,
          operation: 'update',
          requestResourceData: data
        }));
      });
  };

  const handleReset = () => {
    if (remoteSettings) {
      setSettings({ ...DEFAULT_SETTINGS, ...remoteSettings });
      toast({
        title: "Settings Reset",
        description: "Configuration restored to last saved version.",
      });
    } else {
      setSettings(DEFAULT_SETTINGS);
      toast({
        title: "Factory Reset",
        description: "Configuration restored to system defaults.",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <p className="text-muted-foreground animate-pulse">Syncing design configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Site Customization</h1>
          <p className="text-muted-foreground">Manage your website brand, layout, and global configurations.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleReset} disabled={saving} className="gap-2">
            <RefreshCcw className="w-4 h-4" /> Reset
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-primary gap-2 min-w-[140px]">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="appearance" className="space-y-6">
        <div className="bg-secondary/30 rounded-lg p-1">
          <TabsList className="bg-transparent w-full justify-start overflow-x-auto h-auto flex-nowrap">
            <TabsTrigger value="appearance" className="gap-2 px-4 py-2 shrink-0">
              <Palette className="w-4 h-4" /> Appearance
            </TabsTrigger>
            <TabsTrigger value="layout" className="gap-2 px-4 py-2 shrink-0">
              <LayoutIcon className="w-4 h-4" /> Layout
            </TabsTrigger>
            <TabsTrigger value="branding" className="gap-2 px-4 py-2 shrink-0">
              <ImageIcon className="w-4 h-4" /> Branding
            </TabsTrigger>
            <TabsTrigger value="seo" className="gap-2 px-4 py-2 shrink-0">
              <Search className="w-4 h-4" /> SEO
            </TabsTrigger>
            <TabsTrigger value="social" className="gap-2 px-4 py-2 shrink-0">
              <Share2 className="w-4 h-4" /> Social
            </TabsTrigger>
            <TabsTrigger value="maintenance" className="gap-2 px-4 py-2 shrink-0">
              <ShieldCheck className="w-4 h-4" /> System & Safety
            </TabsTrigger>
          </TabsList>
        </div>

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
                    <Input 
                      value={settings.primaryColor} 
                      onChange={(e) => setSettings({...settings, primaryColor: e.target.value})}
                      className="font-mono text-xs" 
                    />
                    <div className="w-10 h-10 rounded-lg border border-border shrink-0" style={{ backgroundColor: `hsl(${settings.primaryColor})` }} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Accent Color (HSL)</Label>
                  <div className="flex gap-3">
                    <Input 
                      value={settings.accentColor} 
                      onChange={(e) => setSettings({...settings, accentColor: e.target.value})}
                      className="font-mono text-xs" 
                    />
                    <div className="w-10 h-10 rounded-lg border border-border shrink-0" style={{ backgroundColor: `hsl(${settings.accentColor})` }} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>UI Border Radius</Label>
                  <select 
                    value={settings.borderRadius} 
                    onChange={(e) => setSettings({...settings, borderRadius: e.target.value})}
                    className="w-full h-10 px-3 bg-background border border-border rounded-md text-sm"
                  >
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
                  <Input 
                    value={settings.headlineFont} 
                    onChange={(e) => setSettings({...settings, headlineFont: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Body Font</Label>
                  <Input 
                    value={settings.bodyFont} 
                    onChange={(e) => setSettings({...settings, bodyFont: e.target.value})}
                  />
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
                  <Switch 
                    checked={settings.stickyHeader} 
                    onCheckedChange={(val) => setSettings({...settings, stickyHeader: val})} 
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Glassmorphism Effect</Label>
                    <p className="text-xs text-muted-foreground">Blurred background on navbar</p>
                  </div>
                  <Switch 
                    checked={settings.glassmorphism} 
                    onCheckedChange={(val) => setSettings({...settings, glassmorphism: val})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Navbar Style</Label>
                  <select 
                    value={settings.navbarStyle} 
                    onChange={(e) => setSettings({...settings, navbarStyle: e.target.value})}
                    className="w-full h-10 px-3 bg-background border border-border rounded-md text-sm"
                  >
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
                  <Switch 
                    checked={settings.pageTransitions} 
                    onCheckedChange={(val) => setSettings({...settings, pageTransitions: val})} 
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Hover Scaling</Label>
                    <p className="text-xs text-muted-foreground">Interactive scale effect on cards</p>
                  </div>
                  <Switch 
                    checked={settings.hoverScaling} 
                    onCheckedChange={(val) => setSettings({...settings, hoverScaling: val})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <MousePointer2 className="w-3 h-3" /> Custom Cursor
                  </Label>
                  <select 
                    value={settings.customCursor} 
                    onChange={(e) => setSettings({...settings, customCursor: e.target.value})}
                    className="w-full h-10 px-3 bg-background border border-border rounded-md text-sm"
                  >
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
              <CardTitle>Logo & Brand Assets</CardTitle>
              <CardDescription>Manage your visual brand identifiers using image URLs.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <Label>Main Logo URL</Label>
                  <Input 
                    value={settings.logoUrl} 
                    onChange={(e) => setSettings({...settings, logoUrl: e.target.value})}
                    placeholder="https://example.com/logo.png"
                  />
                  <div className="h-32 border border-dashed border-border rounded-xl flex items-center justify-center bg-background/50 overflow-hidden">
                    {settings.logoUrl ? (
                      <div className="relative w-full h-full p-4">
                        <img 
                          src={settings.logoUrl} 
                          alt="Logo Preview" 
                          className="w-full h-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <ImageIcon className="w-6 h-6" />
                        <span className="text-[10px] uppercase tracking-wider">Logo Preview</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <Label>Favicon URL</Label>
                  <Input 
                    value={settings.faviconUrl} 
                    onChange={(e) => setSettings({...settings, faviconUrl: e.target.value})}
                    placeholder="https://example.com/favicon.ico"
                  />
                  <div className="h-32 border border-dashed border-border rounded-xl flex items-center justify-center bg-background/50">
                    {settings.faviconUrl ? (
                      <div className="p-4 bg-white rounded-lg">
                        <img 
                          src={settings.faviconUrl} 
                          alt="Favicon Preview" 
                          className="w-8 h-8 object-contain"
                        />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <Smartphone className="w-6 h-6" />
                        <span className="text-[10px] uppercase tracking-wider">Favicon Preview</span>
                      </div>
                    )}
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
                <Input 
                  value={settings.siteTitle} 
                  onChange={(e) => setSettings({...settings, siteTitle: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <Label>Default Meta Description</Label>
                <Textarea 
                  value={settings.metaDescription} 
                  onChange={(e) => setSettings({...settings, metaDescription: e.target.value})}
                  className="min-h-[100px]"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Google Analytics ID</Label>
                  <Input 
                    value={settings.analyticsId} 
                    onChange={(e) => setSettings({...settings, analyticsId: e.target.value})}
                    placeholder="G-XXXXXXXXXX" 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Robots Policy</Label>
                  <select 
                    value={settings.robotsPolicy} 
                    onChange={(e) => setSettings({...settings, robotsPolicy: e.target.value})}
                    className="w-full h-10 px-3 bg-background border border-border rounded-md text-sm"
                  >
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
                  <Input 
                    value={settings.twitterLink} 
                    onChange={(e) => setSettings({...settings, twitterLink: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>LinkedIn Company Page</Label>
                  <Input 
                    value={settings.linkedinLink} 
                    onChange={(e) => setSettings({...settings, linkedinLink: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>GitHub Organization</Label>
                  <Input 
                    value={settings.githubLink} 
                    onChange={(e) => setSettings({...settings, githubLink: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Instagram Profile</Label>
                  <Input 
                    value={settings.instagramLink} 
                    onChange={(e) => setSettings({...settings, instagramLink: e.target.value})} 
                  />
                </div>
              </div>
              <div className="pt-4 border-t border-border mt-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Show Social Feed</Label>
                    <p className="text-xs text-muted-foreground">Display latest updates in the home page footer</p>
                  </div>
                  <Switch 
                    checked={settings.showSocialFeed} 
                    onCheckedChange={(val) => setSettings({...settings, showSocialFeed: val})} 
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maintenance">
          <div className="space-y-6">
            <div className="bg-destructive/10 border border-destructive/20 p-6 rounded-2xl flex items-start gap-4">
              <AlertTriangle className="w-8 h-8 text-destructive shrink-0" />
              <div className="space-y-1">
                 <h4 className="font-bold text-destructive">Master Override Warning</h4>
                 <p className="text-sm text-muted-foreground leading-relaxed">
                   Activating Maintenance Mode will propagate an immediate block across all planetary edge nodes. All public traffic will be redirected to the Neural Calibration page. <strong>Only verified Admin IDs will maintain terminal access.</strong>
                 </p>
              </div>
            </div>

            <Card className="bg-secondary/10 border-border">
              <CardHeader>
                <CardTitle>Availability & Safety</CardTitle>
                <CardDescription>Control public site accessibility and safety protocols.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="flex items-center justify-between p-6 bg-background/50 rounded-2xl border border-border shadow-xl">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                       <h4 className="font-bold text-lg">Maintenance Mode</h4>
                       {settings.maintenanceMode && <Zap className="w-4 h-4 text-yellow-500 fill-current animate-pulse" />}
                    </div>
                    <p className="text-sm text-muted-foreground">Show a high-tech "Neural Calibration" page to all non-admin visitors.</p>
                  </div>
                  <Switch 
                    checked={settings.maintenanceMode} 
                    onCheckedChange={(val) => setSettings({...settings, maintenanceMode: val})} 
                    className="scale-125 data-[state=checked]:bg-destructive"
                  />
                </div>

                <div className="flex items-center justify-between p-6 bg-background/50 rounded-2xl border border-border shadow-xl">
                  <div className="space-y-1">
                    <h4 className="font-bold text-lg">Developer Overlay</h4>
                    <p className="text-sm text-muted-foreground">Show tech stack telemetry and debug console in production.</p>
                  </div>
                  <Switch 
                    checked={settings.developerOverlay} 
                    onCheckedChange={(val) => setSettings({...settings, developerOverlay: val})} 
                    />
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Custom Status Log</Label>
                  <Textarea 
                    value={settings.maintenanceMessage} 
                    onChange={(e) => setSettings({...settings, maintenanceMessage: e.target.value})}
                    className="min-h-[120px] bg-background/50 font-mono text-sm leading-relaxed"
                    placeholder="We are currently propagating critical architectural updates across our planetary edge nodes. Estimated recovery: T-MINUS 12:44."
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
