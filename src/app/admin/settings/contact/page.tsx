"use client";

import { useState, useEffect } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Contact, Save, Loader2, RefreshCcw, MapPin, Phone, Mail, Globe } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const DEFAULT_CONTACT_SETTINGS = {
  heroTitle: "Neural",
  heroAccent: "Handshake",
  heroSubtitle: "Initialize a high-bandwidth communication node with our architectural team to explore your next high-performance ecosystem.",
  address: "123 Tech Avenue, Silicon Valley, CA",
  phone: "+1 (555) 000-1234",
  email: "hello@teqbasket.com",
  socialTwitter: "https://twitter.com/teqbasket",
  socialLinkedin: "https://linkedin.com/company/teqbasket",
  socialGithub: "https://github.com/teqbasket",
  formPlaceholderName: "Identity Name",
  formPlaceholderEmail: "Neural Inbox",
  formPlaceholderMessage: "System Message..."
};

export default function ContactSettings() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "contact") : null, [db]);
  const { data: remoteData, isLoading: loading } = useDoc(settingsRef);
  
  const [content, setContent] = useState(DEFAULT_CONTACT_SETTINGS);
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
        toast({ title: "Contact Node Synchronized", description: "Public communication parameters have been updated." });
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

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Contact Portal Editor</h1>
          <p className="text-muted-foreground">Manage public communication channels and ingestion terminal messaging.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setContent(DEFAULT_CONTACT_SETTINGS)} disabled={saving}>
            <RefreshCcw className="w-4 h-4 mr-2" /> Reset Defaults
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-primary min-w-[140px] shadow-lg shadow-primary/20">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Propagate Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-8">
          <Card className="bg-secondary/10 border-white/5">
            <CardHeader>
              <CardTitle>Hero Messaging</CardTitle>
              <CardDescription>Configure high-impact text for the contact hub.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Primary Title</Label>
                  <Input value={content.heroTitle} onChange={e => setContent({...content, heroTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Accent Word</Label>
                  <Input value={content.heroAccent} onChange={e => setContent({...content, heroAccent: e.target.value})} className="text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Sub-Headline</Label>
                <Textarea value={content.heroSubtitle} onChange={e => setContent({...content, heroSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-secondary/10 border-white/5">
            <CardHeader>
              <CardTitle>Identity Node Info</CardTitle>
              <CardDescription>Verified contact data for the planetary mesh.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><MapPin className="w-3 h-3 text-primary" /> HQ Location</Label>
                  <Input value={content.address} onChange={e => setContent({...content, address: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Phone className="w-3 h-3 text-accent" /> Secure Line</Label>
                    <Input value={content.phone} onChange={e => setContent({...content, phone: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Mail className="w-3 h-3 text-green-500" /> Neural Inbox</Label>
                    <Input value={content.email} onChange={e => setContent({...content, email: e.target.value})} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
           <Card className="bg-secondary/10 border-white/5">
            <CardHeader>
              <CardTitle>Social Sync Nodes</CardTitle>
              <CardDescription>Connect social identities to the mesh.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Twitter / X URL</Label>
                <Input value={content.socialTwitter} onChange={e => setContent({...content, socialTwitter: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">LinkedIn URL</Label>
                <Input value={content.socialLinkedin} onChange={e => setContent({...content, socialLinkedin: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">GitHub Registry</Label>
                <Input value={content.socialGithub} onChange={e => setContent({...content, socialGithub: e.target.value})} />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle>Terminal Preview</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="p-6 bg-[#050608] rounded-2xl border border-white/5 flex flex-col gap-4">
                  <h3 className="font-editorial text-3xl uppercase">{content.heroTitle} <span className="text-primary">{content.heroAccent}</span></h3>
                  <p className="text-[10px] text-muted-foreground leading-relaxed italic">"{content.heroSubtitle.slice(0, 80)}..."</p>
                  <div className="pt-4 border-t border-white/5 flex items-center justify-between text-[8px] font-mono uppercase text-primary/60">
                     <span>Node_Status: ACTIVE</span>
                     <span>Sync: 99.4%</span>
                  </div>
               </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
