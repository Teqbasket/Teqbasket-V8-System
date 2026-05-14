"use client";

import { useState, useEffect } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Layout, Save, Loader2, RefreshCcw, Plus, Trash2, Cpu, Terminal } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const DEFAULT_HEADER = {
  logoTitle: "TEQBASKET",
  logoAccent: "SOLUTIONS",
  ctaLabel: "Access Terminal",
  enableCanvas: true,
  links: [
    { label: "Services", url: "/services" },
    { label: "Portfolio", url: "/portfolio" },
    { label: "Marketplace", url: "/marketplace" },
    { label: "API SDK", url: "/docs/api" },
    { label: "Pricing", url: "/pricing" },
    { label: "Dev Support", url: "/developer-support" },
    { label: "TEQ Assistant", url: "/ai-assistant" }
  ]
};

export default function HeaderEditor() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "header") : null, [db]);
  const { data: remoteData, isLoading: loading } = useDoc(settingsRef);
  
  const [content, setContent] = useState(DEFAULT_HEADER);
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
        toast({ title: "Header Updated", description: "Global navigation changes are now live." });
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

  const addLink = () => {
    setContent({ ...content, links: [...content.links, { label: "", url: "" }] });
  };

  const removeLink = (index: number) => {
    const newLinks = [...content.links];
    newLinks.splice(index, 1);
    setContent({ ...content, links: newLinks });
  };

  const updateLink = (index: number, field: 'label' | 'url', value: string) => {
    const newLinks = [...content.links];
    newLinks[index] = { ...newLinks[index], [field]: value };
    setContent({ ...content, links: newLinks });
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Header & Navigation</h1>
          <p className="text-muted-foreground">Manage your brand logo parts, navigation links, and terminal access button.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setContent(DEFAULT_HEADER)} disabled={saving}>
            <RefreshCcw className="w-4 h-4 mr-2" /> Reset Defaults
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-primary min-w-[140px]">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Save Header
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Branding & CTA</CardTitle>
              <CardDescription>Configure the visible logo and main action button.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Logo Text (Primary)</Label>
                  <Input value={content.logoTitle} onChange={e => setContent({...content, logoTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Logo Accent</Label>
                  <Input value={content.logoAccent} onChange={e => setContent({...content, logoAccent: e.target.value})} className="text-accent" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Main CTA Button Label</Label>
                <Input value={content.ctaLabel} onChange={e => setContent({...content, ctaLabel: e.target.value})} />
              </div>

              <div className="flex items-center justify-between p-4 bg-background/50 rounded-xl border border-border">
                 <div className="space-y-1">
                   <p className="text-sm font-bold">Neural Pulse Backdrop</p>
                   <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Enable high-speed data propagation animation in header</p>
                 </div>
                 <Switch 
                  checked={content.enableCanvas} 
                  onCheckedChange={(val) => setContent({...content, enableCanvas: val})} 
                 />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Live Component Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-8 bg-[#050608] rounded-2xl border border-white/5 flex items-center justify-between relative overflow-hidden">
                {content.enableCanvas && (
                  <div className="absolute inset-0 opacity-20 pointer-events-none">
                    <div className="absolute top-1/2 left-0 w-full h-[1px] bg-primary animate-pulse" />
                    <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-accent rounded-full animate-ping" />
                  </div>
                )}
                <div className="flex items-center gap-2 relative z-10">
                  <div className="p-1.5 bg-primary rounded-lg"><Cpu className="w-4 h-4 text-white" /></div>
                  <span className="font-headline font-bold text-xs uppercase">{content.logoTitle}<span className="text-accent">{content.logoAccent}</span></span>
                </div>
                <div className="flex gap-4 relative z-10">
                   {content.links.slice(0, 2).map((l, i) => (
                     <span key={i} className="text-[9px] uppercase font-bold text-muted-foreground">{l.label}</span>
                   ))}
                </div>
                <div className="px-4 py-1.5 bg-primary rounded-full text-[9px] font-bold uppercase relative z-10 shadow-lg shadow-primary/20">{content.ctaLabel}</div>
              </div>
            </CardContent>
          </Card>

          <div className="p-6 bg-primary/5 border border-primary/10 rounded-2xl flex items-start gap-4">
            <Terminal className="w-5 h-5 text-primary shrink-0 mt-1" />
            <div className="space-y-1">
              <p className="text-sm font-bold">Developer Note</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Changes saved here will propagate through the V8 mesh and be visible to all users across the planetary edge nodes. Ensure all destination URLs are valid.
              </p>
            </div>
          </div>
        </div>

        <div>
          <Card className="bg-secondary/10 border-border h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Navigation Matrix</CardTitle>
                <CardDescription>Manage main header links and system nodes.</CardDescription>
              </div>
              <Button size="sm" variant="outline" onClick={addLink} className="gap-2">
                <Plus className="w-3 h-3" /> Add Node
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {content.links.map((link, index) => (
                  <div key={index} className="flex gap-3 items-end p-4 bg-background/50 rounded-xl border border-white/5 relative group">
                    <div className="flex-1 space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Label</Label>
                      <Input 
                        value={link.label} 
                        onChange={e => updateLink(index, 'label', e.target.value)} 
                        className="bg-background h-9 text-sm"
                      />
                    </div>
                    <div className="flex-[2] space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Destination</Label>
                      <Input 
                        value={link.url} 
                        onChange={e => updateLink(index, 'url', e.target.value)} 
                        className="bg-background h-9 text-sm font-mono"
                      />
                    </div>
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      onClick={() => removeLink(index)} 
                      className="text-destructive hover:bg-destructive/10 shrink-0 h-9 w-9"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                {content.links.length === 0 && (
                  <div className="text-center py-20 border border-dashed border-white/10 rounded-2xl">
                    <p className="text-muted-foreground italic text-sm">No navigation nodes defined.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
