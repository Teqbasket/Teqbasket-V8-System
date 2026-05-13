
"use client";

import { useState, useEffect } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Code, Save, Loader2, RefreshCcw, Plus, Trash2, ShieldCheck, Zap } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const DEFAULT_SETTINGS = {
  heroTitle: "Developer",
  heroAccent: "Support",
  heroSubtitle: "Direct architectural sync for technical teams building on the Teqbasket V8 Ecosystem. Initialize an inquiry for deep-mesh triage.",
  quickStartNodes: [
    { label: "API Sync", desc: "Establish secure tunnel mesh.", icon: "Zap" },
    { label: "V8 Isolate", desc: "Optimize runtime concurrency.", icon: "Cpu" },
    { label: "Zero-Trust", desc: "Verify identity node audits.", icon: "ShieldCheck" }
  ],
  integrationGuides: [
    {
      title: "V8 Mesh Synchronization",
      code: `// Initialize Teqbasket Mesh Protocol
import { provision } from '@teqbasket/v8-core';

const mesh = await provision({
  nodeId: 'v8_isolate_01',
  region: 'global_edge',
  concurrency: 'infinity'
});

console.log('HANDSHAKE_ESTABLISHED: ', mesh.id);`,
      desc: "Use this protocol to initialize a distributed runtime node."
    }
  ]
};

export default function SupportSettings() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "support") : null, [db]);
  const { data: remoteData, isLoading: loading } = useDoc(settingsRef);
  
  const [content, setContent] = useState(DEFAULT_SETTINGS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (remoteData) {
      setContent(prev => ({ ...prev, ...remoteData }));
    }
  }, [remoteData]);

  const handleSave = () => {
    if (!settingsRef) return;
    setSaving(true);
    
    const data = { ...content, updatedAt: serverTimestamp() };
    
    setDoc(settingsRef, data, { merge: true })
      .then(() => {
        toast({ title: "Support Mesh Updated", description: "Documentation and guide parameters synchronized." });
      })
      .catch(e => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: settingsRef.path,
          operation: 'update',
          requestResourceData: data
        }));
      })
      .finally(() => setSaving(false));
  };

  const addGuide = () => {
    setContent({
      ...content,
      integrationGuides: [...content.integrationGuides, { title: "New Guide Node", code: "// New Protocol Node", desc: "Protocol description." }]
    });
  };

  const removeGuide = (idx: number) => {
    const newList = [...content.integrationGuides];
    newList.splice(idx, 1);
    setContent({ ...content, integrationGuides: newList });
  };

  const updateGuide = (idx: number, field: string, val: string) => {
    const newList = [...content.integrationGuides];
    newList[idx] = { ...newList[idx], [field]: val };
    setContent({ ...content, integrationGuides: newList });
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight uppercase">Support Editor</h1>
          <p className="text-muted-foreground">Manage documentation guides, hero messaging, and quick-start protocols.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setContent(DEFAULT_SETTINGS)} disabled={saving}>
            <RefreshCcw className="w-4 h-4 mr-2" /> Reset
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-primary min-w-[140px] font-bold uppercase tracking-widest text-xs h-11">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Propagate Changes
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-8">
          <Card className="bg-secondary/10 border-white/5">
            <CardHeader>
              <CardTitle>Hero Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Title</Label>
                  <Input value={content.heroTitle} onChange={e => setContent({...content, heroTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Accent</Label>
                  <Input value={content.heroAccent} onChange={e => setContent({...content, heroAccent: e.target.value})} className="text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Subtitle</Label>
                <Textarea value={content.heroSubtitle} onChange={e => setContent({...content, heroSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-secondary/10 border-white/5">
            <CardHeader>
              <CardTitle>Quick Start Protocols</CardTitle>
              <CardDescription>The 3 feature nodes shown below the hero.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {content.quickStartNodes.map((node, i) => (
                <div key={i} className="p-4 bg-background/50 border border-white/5 rounded-xl space-y-4">
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[9px] uppercase font-bold">Label</Label>
                        <Input value={node.label} onChange={e => {
                          const newList = [...content.quickStartNodes];
                          newList[i].label = e.target.value;
                          setContent({...content, quickStartNodes: newList});
                        }} />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[9px] uppercase font-bold">Description</Label>
                        <Input value={node.desc} onChange={e => {
                          const newList = [...content.quickStartNodes];
                          newList[i].desc = e.target.value;
                          setContent({...content, quickStartNodes: newList});
                        }} />
                      </div>
                   </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7 space-y-8">
           <Card className="bg-secondary/10 border-white/5">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Integration Protocol Guides</CardTitle>
                <CardDescription>Code snippets and documentation blocks.</CardDescription>
              </div>
              <Button size="sm" variant="outline" onClick={addGuide} className="h-8 gap-2">
                <Plus className="w-3 h-3" /> Add Guide Node
              </Button>
            </CardHeader>
            <CardContent className="space-y-8">
               {content.integrationGuides.map((guide, i) => (
                 <div key={i} className="p-6 bg-black/40 border border-white/5 rounded-2xl space-y-4 relative group">
                    <Button variant="ghost" size="icon" onClick={() => removeGuide(i)} className="absolute top-4 right-4 text-destructive opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    <div className="space-y-2">
                       <Label className="text-[10px] uppercase font-bold text-primary">Guide Title</Label>
                       <Input value={guide.title} onChange={e => updateGuide(i, 'title', e.target.value)} className="bg-background/50 font-bold" />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] uppercase font-bold text-muted-foreground">Description Node</Label>
                       <Textarea value={guide.desc} onChange={e => updateGuide(i, 'desc', e.target.value)} rows={2} className="bg-background/50 text-xs" />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] uppercase font-bold text-accent flex items-center gap-2">
                         <Zap className="w-3 h-3" /> V8 Protocol Code (TypeScript/JSX)
                       </Label>
                       <Textarea 
                        value={guide.code} 
                        onChange={e => updateGuide(i, 'code', e.target.value)} 
                        rows={6} 
                        className="bg-background/80 font-mono text-[11px] border-accent/20" 
                       />
                    </div>
                 </div>
               ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
