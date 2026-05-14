"use client";

import { useState, useEffect } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PanelsTopLeft, Save, Loader2, RefreshCcw, Plus, Trash2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const DEFAULT_FOOTER = {
  companyName: "Teqbasket Solutions",
  companyDescription: "Elevating businesses through innovative technology, custom development, and strategic cloud solutions.",
  address: "123 Tech Avenue, Silicon Valley, CA",
  phone: "+1 (555) 000-1234",
  email: "hello@teqbasket.com",
  copyright: "Teqbasket Solutions. All rights reserved.",
  twitter: "https://twitter.com/teqbasket",
  linkedin: "https://linkedin.com/company/teqbasket",
  github: "https://github.com/teqbasket",
  links: [
    { label: "Services Catalog", url: "/services" },
    { label: "Project Portfolio", url: "/portfolio" },
    { label: "Marketplace", url: "/marketplace" },
    { label: "Pricing", url: "/pricing" },
    { label: "V8 API Gateway", url: "/docs/api" },
    { label: "TEQ Assistant", url: "/ai-assistant" }
  ]
};

export default function FooterEditor() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "footer") : null, [db]);
  const { data: remoteData, isLoading: loading } = useDoc(settingsRef);
  
  const [content, setContent] = useState(DEFAULT_FOOTER);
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
        toast({ title: "Footer Updated", description: "Changes are now live across all pages." });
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
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Footer Content Editor</h1>
          <p className="text-muted-foreground">Customize your company branding, contact details, and site-wide navigation links.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setContent(DEFAULT_FOOTER)} disabled={saving}>
            <RefreshCcw className="w-4 h-4 mr-2" /> Reset Defaults
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-primary min-w-[140px]">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Branding & Description</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Company Name</Label>
                <Input value={content.companyName} onChange={e => setContent({...content, companyName: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Company Description</Label>
                <Textarea value={content.companyDescription} onChange={e => setContent({...content, companyDescription: e.target.value})} rows={4} />
              </div>
              <div className="space-y-2">
                <Label>Copyright Text</Label>
                <Input value={content.copyright} onChange={e => setContent({...content, copyright: e.target.value})} />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Office Address</Label>
                <Input value={content.address} onChange={e => setContent({...content, address: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={content.phone} onChange={e => setContent({...content, phone: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={content.email} onChange={e => setContent({...content, email: e.target.value})} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-secondary/10 border-border">
            <CardHeader>
              <CardTitle>Social Media Profiles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Twitter / X URL</Label>
                <Input value={content.twitter} onChange={e => setContent({...content, twitter: e.target.value})} placeholder="https://twitter.com/..." />
              </div>
              <div className="space-y-2">
                <Label>LinkedIn URL</Label>
                <Input value={content.linkedin} onChange={e => setContent({...content, linkedin: e.target.value})} placeholder="https://linkedin.com/..." />
              </div>
              <div className="space-y-2">
                <Label>GitHub URL</Label>
                <Input value={content.github} onChange={e => setContent({...content, github: e.target.value})} placeholder="https://github.com/..." />
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="bg-secondary/10 border-border h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Quick Links Mesh</CardTitle>
                <CardDescription>Manage the navigation links displayed in the footer.</CardDescription>
              </div>
              <Button size="sm" variant="outline" onClick={addLink} className="gap-2">
                <Plus className="w-3 h-3" /> Add Link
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
                        className="bg-background"
                      />
                    </div>
                    <div className="flex-[2] space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Destination URL</Label>
                      <Input 
                        value={link.url} 
                        onChange={e => updateLink(index, 'url', e.target.value)} 
                        className="bg-background"
                      />
                    </div>
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      onClick={() => removeLink(index)} 
                      className="text-destructive hover:bg-destructive/10 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                {content.links.length === 0 && (
                  <div className="text-center py-20 border border-dashed border-white/10 rounded-2xl">
                    <p className="text-muted-foreground italic text-sm">No navigation links defined.</p>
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
