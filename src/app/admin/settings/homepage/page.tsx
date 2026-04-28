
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
    if (!settingsRef) return;
    setSaving(true);
    
    setDoc(settingsRef, { ...content, updatedAt: serverTimestamp() }, { merge: true })
      .then(() => {
        toast({ title: "Homepage Updated", description: "Changes are now live on the site." });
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
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Homepage Content Editor</h1>
          <p className="text-muted-foreground">Customize the primary marketing messages and section headers.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setContent(DEFAULT_HOMEPAGE)} disabled={saving}>
            <RefreshCcw className="w-4 h-4 mr-2" /> Reset Defaults
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-primary min-w-[140px]">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Save Changes
          </Button>
        </div>
      </div>

      <Tabs defaultValue="hero" className="space-y-6">
        <TabsList className="bg-secondary/30">
          <TabsTrigger value="hero" className="gap-2"><Home className="w-4 h-4" /> Hero Section</TabsTrigger>
          <TabsTrigger value="services" className="gap-2"><Layout className="w-4 h-4" /> Services</TabsTrigger>
          <TabsTrigger value="agent" className="gap-2"><Cpu className="w-4 h-4" /> Agent Flow</TabsTrigger>
          <TabsTrigger value="marketplace" className="gap-2"><ShoppingBag className="w-4 h-4" /> Marketplace</TabsTrigger>
        </TabsList>

        <TabsContent value="hero">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Main Hero Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Upper Badge Text</Label>
                <Input value={content.heroBadge} onChange={e => setContent({...content, heroBadge: e.target.value})} />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Main Title (First Part)</Label>
                  <Input value={content.heroTitle} onChange={e => setContent({...content, heroTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Title (Second Part)</Label>
                  <Input value={content.heroTitleAccent} onChange={e => setContent({...content, heroTitleAccent: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Hero Subtitle</Label>
                <Textarea value={content.heroSubtitle} onChange={e => setContent({...content, heroSubtitle: e.target.value})} rows={3} />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Primary Action Button</Label>
                  <Input value={content.heroPrimaryBtn} onChange={e => setContent({...content, heroPrimaryBtn: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Secondary Action Button</Label>
                  <Input value={content.heroSecondaryBtn} onChange={e => setContent({...content, heroSecondaryBtn: e.target.value})} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Services Overview Header</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Section Title</Label>
                  <Input value={content.servicesTitle} onChange={e => setContent({...content, servicesTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Word</Label>
                  <Input value={content.servicesAccent} onChange={e => setContent({...content, servicesAccent: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Section Description</Label>
                <Textarea value={content.servicesSubtitle} onChange={e => setContent({...content, servicesSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="agent">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Agent Lifecycle Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Section Title</Label>
                  <Input value={content.agentTitle} onChange={e => setContent({...content, agentTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Word</Label>
                  <Input value={content.agentAccent} onChange={e => setContent({...content, agentAccent: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Section Description</Label>
                <Textarea value={content.agentSubtitle} onChange={e => setContent({...content, agentSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="marketplace">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Marketplace Showcase Header</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Section Title</Label>
                  <Input value={content.marketplaceTitle} onChange={e => setContent({...content, marketplaceTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Accent Word</Label>
                  <Input value={content.marketplaceAccent} onChange={e => setContent({...content, marketplaceAccent: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Section Description</Label>
                <Textarea value={content.marketplaceSubtitle} onChange={e => setContent({...content, marketplaceSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
