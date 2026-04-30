"use client";

import { useState, useEffect, useMemo } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Home, Layout, Cpu, ShoppingBag, Save, Loader2, RefreshCcw, Layers, Zap, Terminal, RefreshCw, Box, Globe, Users, Briefcase } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const DEFAULT_HOMEPAGE = {
  heroBadge: "V8 Runtimes for Enterprise",
  heroTitle: "Architect",
  heroTitleAccent: "Digital Flow",
  heroSubtitle: "We engineer high-performance software ecosystems, automated cloud meshes, and digital asset marketplaces for the next era of scale.",
  heroPrimaryBtn: "Deploy Services",
  heroSecondaryBtn: "View Mesh",
  
  bentoTitle: "Core",
  bentoAccent: "Ecosystem",
  bentoSubtitle: "A modular approach to high-performance technology infrastructure, built on distributed V8 isolates and zero-trust kernels.",
  
  toolsTitle: "Powered by",
  toolsAccent: "Modern Tools",
  toolsSubtitle: "We synchronize elite modern technologies into a high-performance ecosystem, ensuring absolute scalability and intelligence at the planetary edge.",
  
  servicesTitle: "Expert",
  servicesAccent: "Ecosystems",
  servicesSubtitle: "We provide a full spectrum of IT services tailored to modern enterprises, powered by our custom high-performance V8 runtime architecture.",
  
  solutionsTitle: "Unified",
  solutionsAccent: "Ecosystem",
  solutionsSubtitle: "We fuse website interfaces, high-propagation content engines, and secure relationship kernels into a singular runtime mesh.",
  
  strategyTitle: "Strategic",
  strategyAccent: "Synergy",
  strategySubtitle: "Our elite engineering clusters synchronize human strategy with automated ERP construction at the planetary edge.",

  infraTitle: "Planetary",
  infraAccent: "Scale",
  infraSubtitle: "A high-performance mesh of self-assembling UI kernels and adaptive layouts, built on high-concurrency V8 runtimes for global reach.",

  devCycleTitle: "Development",
  devCycleAccent: "Continuum",
  devCycleSubtitle: "Our circular methodology fuses UI/UX strategy with elite web and mobile engineering, ensuring a seamless data flow across the entire digital lifecycle.",
  
  toolchainTitle: "Toolchain",
  toolchainAccent: "Continuum",
  toolchainSubtitle: "High-performance localized authorship environments synchronized with global V8 clusters.",
  
  agentTitle: "Agentic",
  agentAccent: "Lifecycle",
  agentSubtitle: "Our AI agents orchestrate the entire development mesh, from initial inquiry to global propagation.",
  
  marketplaceTitle: "Premium",
  marketplaceAccent: "Digital Assets",
  marketplaceSubtitle: "Production-hardened codebases, modular UI kernels, and pre-integrated AI pipelines ready for deployment.",

  partnersTitle: "Recognized by",
  partnersAccent: "the Best",
  partnersSubtitle: "We are integrated with the world's most powerful technical ecosystems and infrastructure nodes.",

  industryTitle: "Solving IT Challenges",
  industryAccent: "Every Industry",
  industrySubtitle: "We engineer specialized technical kernels for mission-critical operations across 20 global industry verticals, every single day.",

  erpTitle: "Enterprise",
  erpAccent: "Mesh",
  erpSubtitle: "Our high-performance ERP kernels synchronize mission-critical business logic across your entire enterprise infrastructure."
};

export default function HomepageEditor() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: remoteData, loading } = useDoc(settingsRef);
  
  const [content, setContent] = useState(DEFAULT_HOMEPAGE);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (remoteData) {
      setContent(prev => ({ ...prev, ...remoteData }));
    }
  }, [remoteData]);

  const handleSave = () => {
    if (!settingsRef) {
      toast({ title: "Database Error", description: "Could not establish connection.", variant: "destructive" });
      return;
    }
    setSaving(true);
    
    setDoc(settingsRef, { ...content, updatedAt: serverTimestamp() }, { merge: true })
      .then(() => {
        toast({ title: "Homepage Updated", description: "Global propagation complete. Changes are now live." });
      })
      .catch(e => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: settingsRef.path,
          operation: 'update',
          requestResourceData: content
        }));
      })
      .finally(() => setSaving(false));
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <p className="text-muted-foreground animate-pulse font-mono text-xs uppercase tracking-widest">Syncing Homepage Kernel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Homepage Content Editor</h1>
          <p className="text-muted-foreground">Manage the technical messaging and section headers of your platform.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setContent(DEFAULT_HOMEPAGE)} disabled={saving}>
            <RefreshCcw className="w-4 h-4 mr-2" /> Reset Defaults
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-primary min-w-[140px]">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            {saving ? "Propagating..." : "Save Changes"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="hero" className="space-y-6">
        <ScrollArea className="w-full whitespace-nowrap bg-secondary/30 rounded-xl p-1">
          <TabsList className="bg-transparent h-12 inline-flex">
            <TabsTrigger value="hero" className="gap-2 h-full"><Home className="w-4 h-4" /> Hero</TabsTrigger>
            <TabsTrigger value="partners" className="gap-2 h-full"><Globe className="w-4 h-4" /> Global Mesh</TabsTrigger>
            <TabsTrigger value="industry" className="gap-2 h-full"><Briefcase className="w-4 h-4" /> Industry Mesh</TabsTrigger>
            <TabsTrigger value="erp" className="gap-2 h-full"><Layers className="w-4 h-4" /> ERP Mesh</TabsTrigger>
            <TabsTrigger value="bento" className="gap-2 h-full"><Box className="w-4 h-4" /> Bento Mesh</TabsTrigger>
            <TabsTrigger value="tools" className="gap-2 h-full"><Layers className="w-4 h-4" /> Modern Tools</TabsTrigger>
            <TabsTrigger value="services" className="gap-2 h-full"><Layout className="w-4 h-4" /> Services</TabsTrigger>
            <TabsTrigger value="solutions" className="gap-2 h-full"><Zap className="w-4 h-4" /> Solutions Flow</TabsTrigger>
            <TabsTrigger value="infra" className="gap-2 h-full"><Globe className="w-4 h-4" /> Global Infrastructure</TabsTrigger>
            <TabsTrigger value="strategy" className="gap-2 h-full"><Users className="w-4 h-4" /> Strategy Mesh</TabsTrigger>
            <TabsTrigger value="devcycle" className="gap-2 h-full"><RefreshCw className="w-4 h-4" /> Dev Continuum</TabsTrigger>
            <TabsTrigger value="toolchain" className="gap-2 h-full"><Terminal className="w-4 h-4" /> Toolchain Flow</TabsTrigger>
            <TabsTrigger value="agent" className="gap-2 h-full"><Cpu className="w-4 h-4" /> Agent Flow</TabsTrigger>
            <TabsTrigger value="marketplace" className="gap-2 h-full"><ShoppingBag className="w-4 h-4" /> Marketplace</TabsTrigger>
          </TabsList>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        {/* Hero Section */}
        <TabsContent value="hero" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Architectural Hero</CardTitle>
              <CardDescription>The primary high-impact section at the top of the page.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Dynamic Badge</Label>
                <Input value={content.heroBadge} onChange={e => setContent({...content, heroBadge: e.target.value})} />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Primary Title</Label>
                  <Input value={content.heroTitle} onChange={e => setContent({...content, heroTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Title</Label>
                  <Input value={content.heroTitleAccent} onChange={e => setContent({...content, heroTitleAccent: e.target.value})} className="text-accent" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Hero Mission Statement</Label>
                <Textarea value={content.heroSubtitle} onChange={e => setContent({...content, heroSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ERP Section */}
        <TabsContent value="erp" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>ERP Infrastructure Mesh</CardTitle>
              <CardDescription>Customize the circular ERP orchestration headers.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={content.erpTitle} onChange={e => setContent({...content, erpTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Word</Label>
                  <Input value={content.erpAccent} onChange={e => setContent({...content, erpAccent: e.target.value})} className="text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={content.erpSubtitle} onChange={e => setContent({...content, erpSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Global Infrastructure */}
        <TabsContent value="infra" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Global Infrastructure Messaging</CardTitle>
              <CardDescription>Customize the planetary globe section headers.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={content.infraTitle} onChange={e => setContent({...content, infraTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Word</Label>
                  <Input value={content.infraAccent} onChange={e => setContent({...content, infraAccent: e.target.value})} className="text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={content.infraSubtitle} onChange={e => setContent({...content, infraSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Industry Mesh */}
        <TabsContent value="industry" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Industry Solutions Mesh</CardTitle>
              <CardDescription>Customize the "Solving IT Challenges" section.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={content.industryTitle} onChange={e => setContent({...content, industryTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Word</Label>
                  <Input value={content.industryAccent} onChange={e => setContent({...content, industryAccent: e.target.value})} className="text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={content.industrySubtitle} onChange={e => setContent({...content, industrySubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Strategy Mesh Section */}
        <TabsContent value="strategy" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Strategic Synergy Mesh</CardTitle>
              <CardDescription>Customizable headers for the collaborative engineering visual.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={content.strategyTitle} onChange={e => setContent({...content, strategyTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Word</Label>
                  <Input value={content.strategyAccent} onChange={e => setContent({...content, strategyAccent: e.target.value})} className="text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={content.strategySubtitle} onChange={e => setContent({...content, strategySubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="partners" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Global Mesh Partners</CardTitle>
              <CardDescription>The "Recognized by the Best" marquee headers.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={content.partnersTitle} onChange={e => setContent({...content, partnersTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Word</Label>
                  <Input value={content.partnersAccent} onChange={e => setContent({...content, partnersAccent: e.target.value})} className="text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={content.partnersSubtitle} onChange={e => setContent({...content, partnersSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bento" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Bento Grid Messaging</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={content.bentoTitle} onChange={e => setContent({...content, bentoTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Word</Label>
                  <Input value={content.bentoAccent} onChange={e => setContent({...content, bentoAccent: e.target.value})} className="text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={content.bentoSubtitle} onChange={e => setContent({...content, bentoSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tools" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Modern Tools Header</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={content.toolsTitle} onChange={e => setContent({...content, toolsTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Word</Label>
                  <Input value={content.toolsAccent} onChange={e => setContent({...content, toolsAccent: e.target.value})} className="text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={content.toolsSubtitle} onChange={e => setContent({...content, toolsSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Expert Ecosystems Header</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={content.servicesTitle} onChange={e => setContent({...content, servicesTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Word</Label>
                  <Input value={content.servicesAccent} onChange={e => setContent({...content, servicesAccent: e.target.value})} className="text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={content.servicesSubtitle} onChange={e => setContent({...content, servicesSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="solutions" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Solutions Flow Header</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={content.solutionsTitle} onChange={e => setContent({...content, solutionsTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Word</Label>
                  <Input value={content.solutionsAccent} onChange={e => setContent({...content, solutionsAccent: e.target.value})} className="text-accent" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={content.solutionsSubtitle} onChange={e => setContent({...content, solutionsSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="devcycle" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Development Continuum Header</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={content.devCycleTitle} onChange={e => setContent({...content, devCycleTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Word</Label>
                  <Input value={content.devCycleAccent} onChange={e => setContent({...content, devCycleAccent: e.target.value})} className="text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={content.devCycleSubtitle} onChange={e => setContent({...content, devCycleSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="toolchain" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Toolchain Flow Header</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={content.toolchainTitle} onChange={e => setContent({...content, toolchainTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Word</Label>
                  <Input value={content.toolchainAccent} onChange={e => setContent({...content, toolchainAccent: e.target.value})} className="text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={content.toolchainSubtitle} onChange={e => setContent({...content, toolchainSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="agent" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Agentic Lifecycle Header</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={content.agentTitle} onChange={e => setContent({...content, agentTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Word</Label>
                  <Input value={content.agentAccent} onChange={e => setContent({...content, agentAccent: e.target.value})} className="text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={content.agentSubtitle} onChange={e => setContent({...content, agentSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="marketplace" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Digital Marketplace Header</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={content.marketplaceTitle} onChange={e => setContent({...content, marketplaceTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Word</Label>
                  <Input value={content.marketplaceAccent} onChange={e => setContent({...content, marketplaceAccent: e.target.value})} className="text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={content.marketplaceSubtitle} onChange={e => setContent({...content, marketplaceSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
