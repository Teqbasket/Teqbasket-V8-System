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
  Settings2,
  Info,
  Zap,
  Globe,
  Radio,
  SendHorizontal,
  Lock,
  Moon,
  Sun,
  ShieldAlert,
  Terminal,
  Server
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { db } from '@/core/firebase/client';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { useAudio } from '@/hooks/use-audio';
import { getGlobalAlertConfig, updateGlobalAlertConfig } from '@/app/actions/notification-settings';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * APN Alert & Notification Hub
 * Centralized suite for user preferences and system-wide communication rules.
 */
export default function NotificationSettingsPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const { preferences, updatePreferences, triggerSound } = useAudio();
  
  const [activeTab, setActiveTab] = useState('personal');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessingGlobal, setIsProcessingGlobal] = useState(false);

  // Personal Prefs
  const [prefs, setPrefs] = useState({
    email: true,
    inApp: true,
    deadlineThresholds: [14, 7, 3, 1, 0]
  });

  // Global Config (Admin)
  const [globalConfig, setGlobalConfig] = useState<any>(null);

  const isAdmin = hasPermission(APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE);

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

  useEffect(() => {
    async function loadGlobal() {
      if (isAdmin && activeTab === 'global') {
        setIsLoading(true);
        const res = await getGlobalAlertConfig();
        if (res.success) setGlobalConfig(res.data);
        setIsLoading(false);
      }
    }
    loadGlobal();
  }, [isAdmin, activeTab]);

  const handleSavePersonal = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        notificationPreferences: prefs,
        updatedAt: new Date()
      });
      toast({ title: "Preferences Saved", description: "Your alert settings have been updated." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveGlobal = async () => {
    if (!user || !isAdmin) return;
    setIsProcessingGlobal(true);
    try {
      const result = await updateGlobalAlertConfig(globalConfig);
      if (result.success) {
        toast({ title: "Global Settings Saved", description: "Global alert policies updated." });
      }
    } finally {
      setIsProcessingGlobal(false);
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

  if (isLoading && !globalConfig) {
    return <div className="flex items-center justify-center p-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Alerts & Rules
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Configure how you receive messages and set system-wide communication rules.
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-10">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 backdrop-blur-sm h-auto inline-flex overflow-x-auto custom-scrollbar">
          <TabsTrigger value="personal" className="px-8 py-3 rounded-[1.5rem] font-bold gap-2 text-sm">
            <Bell className="w-4 h-4" /> My Alerts
          </TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="global" className="px-8 py-3 rounded-[1.5rem] font-bold gap-2 text-sm">
              <ShieldAlert className="w-4 h-4" /> Global Settings
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="personal" className="space-y-12 animate-fade-in-up">
          <div className="grid grid-cols-1 gap-12">
            {/* Audio Mesh */}
            <Card className="border-none glass-card p-10 space-y-10">
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                    <Volume2 className="w-5 h-5" /> Sounds
                  </h3>
                  <div className="flex items-center gap-3 px-4 py-2 bg-secondary/10 rounded-2xl border border-border/50">
                    <Label htmlFor="master-mute" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Mute All</Label>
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
                      <Volume1 className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex justify-between">
                        <Label className="text-[10px] font-black uppercase tracking-widest">Volume</Label>
                        <span className="text-[10px] font-black text-primary">{Math.round(preferences.volume * 100)}%</span>
                      </div>
                      <Slider 
                        value={[preferences.volume * 100]} 
                        onValueChange={(v) => updatePreferences({ volume: v[0] / 100 })} 
                        max={100} 
                        step={1}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6">
                    {[
                      { id: 'enableSent', label: 'Message Sent', node: 'SENT' },
                      { id: 'enableReceived', label: 'Message Received', node: 'RECEIVED' },
                      { id: 'enableNotifications', label: 'System Alert', node: 'NOTIFICATION' },
                      { id: 'enableUrgent', label: 'Urgent Alert', node: 'URGENT' },
                    ].map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-6 bg-secondary/5 rounded-2xl border border-border/50 hover:border-primary/20 transition-all">
                        <div className="space-y-1">
                          <p className="text-xs font-black uppercase tracking-widest">{item.label}</p>
                          <button 
                            onClick={() => triggerSound(item.node as any)}
                            className="text-[9px] font-bold text-primary hover:underline uppercase tracking-tighter"
                          >
                            Play Sample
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
                  <Smartphone className="w-5 h-5" /> Delivery Channels
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center justify-between p-6 bg-secondary/10 rounded-2xl border border-border/50">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                        <Bell className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <Label className="text-sm font-black uppercase tracking-widest">In-App</Label>
                        <p className="text-[10px] text-muted-foreground font-medium">Inside your dashboard.</p>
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
                        <Label className="text-sm font-black uppercase tracking-widest">Email</Label>
                        <p className="text-[10px] text-muted-foreground font-medium">To {user?.email}.</p>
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
                  <Clock className="w-5 h-5" /> Deadline Warnings
                </h3>
                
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
                </div>
              </div>

              <Button onClick={handleSavePersonal} disabled={isSaving} className="w-full h-14 text-lg font-black shadow-2xl">
                {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
                Save My Settings
              </Button>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="global" className="space-y-12 animate-fade-in-up">
           {globalConfig && (
             <div className="grid grid-cols-1 gap-12">
                <Card className="border-none glass-card p-10 space-y-10">
                   <div className="space-y-8">
                      <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                         <Globe className="w-5 h-5" /> From Name & Email
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Email Sender Name</Label>
                            <Input value={globalConfig.emailSenderName} onChange={e => setGlobalConfig({...globalConfig, emailSenderName: e.target.value})} className="h-12 rounded-xl" />
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">No-Reply Address</Label>
                            <Input value={globalConfig.emailSenderAddress} onChange={e => setGlobalConfig({...globalConfig, emailSenderAddress: e.target.value})} className="h-12 rounded-xl" />
                         </div>
                      </div>
                   </div>

                   <div className="space-y-8 pt-10 border-t border-border/20">
                      <div className="flex justify-between items-center">
                        <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                           <Moon className="w-5 h-5" /> Quiet Hours
                        </h3>
                        <Switch checked={globalConfig.quietHoursEnabled} onCheckedChange={c => setGlobalConfig({...globalConfig, quietHoursEnabled: c})} />
                      </div>
                      <p className="text-sm text-muted-foreground font-medium">Delay non-critical alerts during these hours.</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Start Time</Label>
                            <Input type="time" value={globalConfig.quietHoursStart} onChange={e => setGlobalConfig({...globalConfig, quietHoursStart: e.target.value})} className="h-12 rounded-xl" />
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">End Time</Label>
                            <Input type="time" value={globalConfig.quietHoursEnd} onChange={e => setGlobalConfig({...globalConfig, quietHoursEnd: e.target.value})} className="h-12 rounded-xl" />
                         </div>
                      </div>
                   </div>

                   <div className="space-y-8 pt-10 border-t border-border/20">
                      <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                         <Terminal className="w-5 h-5" /> System Rules
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">How to send alerts</Label>
                            <Select value={globalConfig.escalationPolicy} onValueChange={v => setGlobalConfig({...globalConfig, escalationPolicy: v})}>
                               <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                               <SelectContent>
                                  <SelectItem value="IMMEDIATE">Immediate Dispatch</SelectItem>
                                  <SelectItem value="BATCHED">Batch Digest (Hourly)</SelectItem>
                               </SelectContent>
                            </Select>
                         </div>
                         <div className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-border/50 mt-6">
                            <Label className="text-[10px] font-black uppercase tracking-widest">Mobile Text (SMS) Enabled</Label>
                            <Switch checked={globalConfig.smsEnabled} onCheckedChange={c => setGlobalConfig({...globalConfig, smsEnabled: c})} />
                         </div>
                      </div>
                   </div>

                   <div className="pt-8 flex justify-end">
                      <Button onClick={handleSaveGlobal} disabled={isProcessingGlobal} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
                         {isProcessingGlobal ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                         Save System Rules
                      </Button>
                   </div>
                </Card>

                <div className="p-8 bg-secondary/10 rounded-[3rem] border border-border/50 flex gap-6">
                   <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center shrink-0 border border-primary/20">
                      <Info className="w-6 h-6 text-primary" />
                   </div>
                   <div className="space-y-2">
                      <p className="text-sm font-black uppercase tracking-widest">System Protocol Notice</p>
                      <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                        These settings are enforced at the server level. Critical security alerts (MFA tokens, login failures) bypass quiet hours to ensure system integrity.
                      </p>
                   </div>
                </div>
             </div>
           )}
        </TabsContent>
      </Tabs>
    </div>
  );
}