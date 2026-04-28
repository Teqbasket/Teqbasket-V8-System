
"use client";

import { useState, useEffect, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Home, Layout, Cpu, ShoppingBag, Save, Loader2, RefreshCcw } from "lucide-react";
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
  servicesTitle: "Expert",
  servicesAccent: "Ecosystems",
  servicesSubtitle: "We provide a full spectrum of IT services tailored to modern enterprises, powered by our custom high-performance V8 runtime architecture.",
  agentTitle: "Agentic",
  agentAccent: "Lifecycle",
  agentSubtitle: "Our AI agents orchestrate the entire development mesh, from initial inquiry to global propagation.",
  marketplaceTitle: "Premium",
  marketplaceAccent: "Digital Assets",
  marketplaceSubtitle: "Production-hardened codebases, modular UI kernels, and pre-integrated AI pipelines ready for deployment."
};

export default function HomepageEditor() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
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
          <Button onClick={handleSave} disabled={saving} className="bg-primary min-w-[160px]">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            {saving ? "Propagating..." : "Save Changes"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="hero" className="space-y-6">
        <TabsList className="bg-secondary/30 h-12 p-1">
          <TabsTrigger value="hero" className="gap-2 h-full"><Home className="w-4 h-4" /> Hero</TabsTrigger>
          <TabsTrigger value="services" className="gap-2 h-full"><Layout className="w-4 h-4" /> Services</TabsTrigger>
          <TabsTrigger value="agent" className="gap-2 h-full"><Cpu className="w-4 h-4" /> Agent Flow</TabsTrigger>
          <TabsTrigger value="marketplace" className="gap-2 h-full"><ShoppingBag className="w-4 h-4" /> Marketplace</TabsTrigger>
        </TabsList>

        <TabsContent value="hero" className="animate-in fade-in-50 duration-500">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Architectural Hero</CardTitle>
              <CardDescription>The primary high-impact section at the top of the page.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Dynamic Badge</Label>
                <Input value={content.heroBadge} onChange={e => setContent({...content, heroBadge: e.target.value})} placeholder="e.g. V8 Runtimes for Enterprise" />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Primary Title</Label>
                  <Input value={content.heroTitle} onChange={e => setContent({...content, heroTitle: e.target.value})} placeholder="Architect" />
                </div>
                <div className="space-y-2">
                  <Label>Accent Title</Label>
                  <Input value={content.heroTitleAccent} onChange={e => setContent({...content, heroTitleAccent: e.target.value})} className="text-accent" placeholder="Digital Flow" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Hero Mission Statement</Label>
                <Textarea value={content.heroSubtitle} onChange={e => setContent({...content, heroSubtitle: e.target.value})} rows={3} />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Primary CTA</Label>
                  <Input value={content.heroPrimaryBtn} onChange={e => setContent({...content, heroPrimaryBtn: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Secondary CTA</Label>
                  <Input value={content.heroSecondaryBtn} onChange={e => setContent({...content, heroSecondaryBtn: e.target.value})} />
                </div>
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
