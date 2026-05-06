
"use client";

import { useState, useEffect } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Timer, Save, Loader2, RefreshCcw, Plus, Trash2, Calendar } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const DEFAULT_SETTINGS = {
  heroTitle: "Schedule",
  heroAccent: "Discovery",
  heroSubtitle: "Initialize a high-bandwidth technical consultation with our lead architects to map your next high-performance ecosystem.",
  topics: [
    "Custom Software Development",
    "Cloud Infrastructure & Mesh",
    "Agentic AI Integration",
    "UI/UX Neural Strategy",
    "E-commerce Core Engineering",
    "Enterprise ERP Kernels",
    "Zero-Trust Security Audit"
  ],
  timeSlots: [
    "09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"
  ],
  policyTitle: "Discovery Policy",
  policyDesc: "All discovery nodes are strictly confidential. We provide a zero-cost 30-minute technical roadmap as a prerequisite for V8 mesh engagement. Security protocols verified."
};

export default function ConsultationsSettings() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "consultations") : null, [db]);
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
        toast({ title: "Protocol Synchronized", description: "Discovery page parameters updated." });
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

  const addItem = (field: 'topics' | 'timeSlots') => {
    setContent({ ...content, [field]: [...content[field], "New Entry"] });
  };

  const removeItem = (field: 'topics' | 'timeSlots', index: number) => {
    const newList = [...content[field]];
    newList.splice(index, 1);
    setContent({ ...content, [field]: newList });
  };

  const updateItem = (field: 'topics' | 'timeSlots', index: number, value: string) => {
    const newList = [...content[field]];
    newList[index] = value;
    setContent({ ...content, [field]: newList });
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
          <h1 className="text-3xl font-bold tracking-tight">Discovery Page Editor</h1>
          <p className="text-muted-foreground">Manage the content, protocols, and time slots for discovery sessions.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setContent(DEFAULT_SETTINGS)} disabled={saving}>
            <RefreshCcw className="w-4 h-4 mr-2" /> Reset
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-primary min-w-[140px] shadow-lg shadow-primary/20 uppercase tracking-widest font-bold text-xs h-11">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-8">
          <Card className="bg-secondary/10 border-white/5">
            <CardHeader>
              <CardTitle>Hero Messaging</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Primary Title</Label>
                  <Input value={content.heroTitle} onChange={e => setContent({...content, heroTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Accent Word</Label>
                  <Input value={content.heroAccent} onChange={e => setContent({...content, heroAccent: e.target.value})} className="text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Sub-Headline</Label>
                <Textarea value={content.heroSubtitle} onChange={e => setContent({...content, heroSubtitle: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-secondary/10 border-white/5">
            <CardHeader>
              <CardTitle>Discovery Policy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Policy Heading</Label>
                <Input value={content.policyTitle} onChange={e => setContent({...content, policyTitle: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Policy Description</Label>
                <Textarea value={content.policyDesc} onChange={e => setContent({...content, policyDesc: e.target.value})} rows={3} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
           <Card className="bg-secondary/10 border-white/5">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Help Topics Matrix</CardTitle>
              <Button size="sm" variant="outline" onClick={() => addItem('topics')} className="h-8 gap-2">
                <Plus className="w-3 h-3" /> Add Topic
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {content.topics.map((topic, i) => (
                <div key={i} className="flex gap-2">
                  <Input 
                    value={topic} 
                    onChange={e => updateItem('topics', i, e.target.value)} 
                    className="bg-background/50 h-9 text-sm" 
                  />
                  <Button size="icon" variant="ghost" onClick={() => removeItem('topics', i)} className="text-destructive h-9 w-9 shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-secondary/10 border-white/5">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Temporal Slots</CardTitle>
              <Button size="sm" variant="outline" onClick={() => addItem('timeSlots')} className="h-8 gap-2">
                <Plus className="w-3 h-3" /> Add Slot
              </Button>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              {content.timeSlots.map((slot, i) => (
                <div key={i} className="flex gap-2">
                  <Input 
                    value={slot} 
                    onChange={e => updateItem('timeSlots', i, e.target.value)} 
                    className="bg-background/50 h-9 text-xs font-mono" 
                  />
                  <Button size="icon" variant="ghost" onClick={() => removeItem('timeSlots', i)} className="text-destructive h-9 w-9 shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
