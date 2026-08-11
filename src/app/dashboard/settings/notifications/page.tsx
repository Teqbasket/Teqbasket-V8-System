
'use client';

import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Mail, 
  Clock, 
  ShieldCheck, 
  Smartphone, 
  Save, 
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Volume2,
  VolumeX,
  Volume1,
  Mic2,
  Settings2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/core/firebase/client';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { useAudio } from '@/hooks/use-audio';
import { cn } from '@/lib/utils';

export default function NotificationPreferencesPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const { preferences, updatePreferences, triggerSound } = useAudio();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [prefs, setPrefs] = useState({
    email: true,
    inApp: true,
    deadlineThresholds: [14, 7, 3, 1, 0]
  });

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(doc(db, 'users', user.uid), (snap) => {
      if (snap.exists() && snap.data().notificationPreferences) {
        setPrefs(snap.data().notificationPreferences);
      }
      setIsLoading(false);
    });
    return () => unsub();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        notificationPreferences: prefs,
        updatedAt: new Date()
      });
      toast({ title: "Preferences Stabilized", description: "Communication channels updated successfully." });
    } finally {
      setIsSaving(false);
    }
  };

  const toggleThreshold = (val: number) => {
    setPrefs(prev => ({
      ...prev,
      deadlineThresholds: prev.deadlineThresholds.includes(val)
        ? prev.deadlineThresholds.filter(v => v !== val)
        : [...prev.deadlineThresholds, val]
    }));
  };

  if (isLoading) {
    return <div className="flex items-center justify-center p-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-32">
      <div className="space-y-2">
        <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
          Alert & Audio Mesh
        </h1>
        <p className="text-muted-foreground text-lg font-medium">
          Configure how intelligence alerts and auditory nodes propagate to your identity.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-12 animate-fade-in-up">
        {/* Audio Mesh Section */}
        <Card className="border-none glass-card p-10 space-y-10">
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                <Volume2 className="w-5 h-5" /> Auditory Feedback
              </h3>
              <div className="flex items-center gap-3 px-4 py-2 bg-secondary/10 rounded-2xl border border-border/50">
                <Label htmlFor="master-mute" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Master Mute</Label>
                <Switch 
                  id="master-mute" 
                  checked={preferences.masterMute} 
                  onCheckedChange={(c) => updatePreferences({ masterMute: c })} 
                />
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-6">
                <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center border border-border/50">
                  {preferences.masterMute ? <VolumeX className="w-5 h-5 text-destructive" /> : <Volume1 className="w-5 h-5 text-primary" />}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Master Volume</Label>
                    <span className="text-[10px] font-black text-primary">{Math.round(preferences.volume * 100)}%</span>
                  </div>
                  <Slider 
                    value={[preferences.volume * 100]} 
                    onValueChange={(v) => updatePreferences({ volume: v[0] / 100 })} 
                    max={100} 
                    step={1}
                    className="cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6">
                {[
                  { id: 'enableSent', label: 'Message Dispatched', node: 'SENT' },
                  { id: 'enableReceived', label: 'Incoming Handshake', node: 'RECEIVED' },
                  { id: 'enableNotifications', label: 'Registry Alert', node: 'NOTIFICATION' },
                  { id: 'enableUrgent', label: 'Critical Adjacency', node: 'URGENT' },
                ].map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-6 bg-secondary/5 rounded-2xl border border-border/50 hover:border-primary/20 transition-all">
                    <div className="space-y-1">
                      <p className="text-xs font-black uppercase tracking-widest">{item.label}</p>
                      <button 
                        onClick={() => triggerSound(item.node as any)}
                        className="text-[9px] font-bold text-primary hover:underline uppercase tracking-tighter"
                      >
                        Sample Node
                      </button>
                    </div>
                    <Switch 
                      checked={preferences[item.id as keyof typeof preferences] as boolean} 
                      onCheckedChange={(c) => updatePreferences({ [item.id]: c })} 
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Channels Section */}
        <Card className="border-none glass-card p-10 space-y-10">
          <div className="space-y-8">
            <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
              <Smartphone className="w-5 h-5" /> Propagation Channels
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center justify-between p-6 bg-secondary/10 rounded-2xl border border-border/50">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                    <Bell className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <Label className="text-sm font-black uppercase tracking-widest">In-App Registry</Label>
                    <p className="text-[10px] text-muted-foreground font-medium">Direct delivery to your dashboard bell.</p>
                  </div>
                </div>
                <Switch 
                  checked={prefs.inApp} 
                  onCheckedChange={(c) => setPrefs({...prefs, inApp: c})} 
                />
              </div>

              <div className="flex items-center justify-between p-6 bg-secondary/10 rounded-2xl border border-border/50">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <Label className="text-sm font-black uppercase tracking-widest">Email Node</Label>
                    <p className="text-[10px] text-muted-foreground font-medium">Official corporate dispatch to {user?.email}.</p>
                  </div>
                </div>
                <Switch 
                  checked={prefs.email} 
                  onCheckedChange={(c) => setPrefs({...prefs, email: c})} 
                />
              </div>
            </div>
          </div>

          <div className="space-y-8 pt-10 border-t border-border/20">
            <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
              <Clock className="w-5 h-5" /> Deadline Thresholds
            </h3>
            <p className="text-muted-foreground font-medium">Select the milestones at which you wish to receive clinical deadline warnings.</p>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[14, 7, 3, 1, 0].map((days) => (
                <div 
                  key={days}
                  onClick={() => toggleThreshold(days)}
                  className={cn(
                    "p-6 rounded-[2rem] border-2 cursor-pointer transition-all text-center space-y-2",
                    prefs.deadlineThresholds.includes(days) ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent"
                  )}
                >
                  <p className="text-2xl font-black">{days === 0 ? 'D' : days}</p>
                  <p className="text-[9px] font-black uppercase tracking-widest opacity-60">
                    {days === 0 ? 'Due Date' : `${days} Days`}
                  </p>
                </div>
              ))}
              <div className="p-6 rounded-[2rem] bg-destructive/5 border-destructive/20 border-2 text-center space-y-2 opacity-60 grayscale cursor-not-allowed">
                 <AlertTriangle className="w-6 h-6 mx-auto text-destructive" />
                 <p className="text-[9px] font-black uppercase tracking-widest">Overdue</p>
              </div>
            </div>
          </div>

          <Button onClick={handleSave} disabled={isSaving} className="w-full h-14 text-lg font-black shadow-2xl">
            {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
            Synchronize Preferences
          </Button>
        </Card>
      </div>
    </div>
  );
}
