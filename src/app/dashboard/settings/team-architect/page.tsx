
'use client';

import { 
  AlertCircle,
  Archive,
  ArrowLeft,
  ArrowRight,
  BadgeAlert,
  BarChart3,
  Bell,
  Binary,
  Box,
  Briefcase, 
  Building2,
  Calculator,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Cloud,
  Code,
  Copy,
  Contact,
  Cpu,
  CreditCard,
  Database,
  Download,
  Edit3, 
  ExternalLink,
  Eye,
  EyeOff,
  Facebook,
  FileCode,
  FileEdit,
  FileSearch,
  FileText,
  Filter,
  Fingerprint,
  Flame,
  Globe,
  Github,
  Hammer,
  Heart,
  History,
  ImageIcon,
  Inbox,
  Info,
  Instagram,
  Layers,
  Layout,
  LayoutDashboard,
  LayoutGrid,
  Link as LinkIcon,
  Linkedin,
  ListTodo,
  Loader2, 
  Lock,
  Mail, 
  MapPin,
  Medal,
  Megaphone,
  Menu,
  MessageSquare,
  Monitor,
  MonitorCheck,
  MoreVertical,
  MousePointer2,
  Palette,
  Paperclip,
  Phone,
  Play,
  Plus,
  PlusCircle,
  RefreshCcw,
  RotateCcw,
  Save,
  Scale,
  Search,
  SearchCode,
  Send,
  SendHorizontal,
  Settings,
  Settings2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
  Terminal,
  Trophy,
  TrendingUp,
  Twitter,
  Type,
  Upload,
  User, 
  UserPlus,
  Users,
  X,
  XCircle,
  Zap,
  ZapOff,
  Video,
  Film
} from 'lucide-react';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { stabilizeManagedNode } from '@/app/actions/cms-management';
import { updateHRParameters } from '@/app/actions/hr-management';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { cn } from '@/lib/utils';
import { where, limit } from 'firebase/firestore';
import TeamPage from '@/app/team/page';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { optimizeImageToWebP } from '@/lib/image-optimization';

const ICON_OPTIONS = [
  { id: 'Users', icon: Users },
  { id: 'ShieldCheck', icon: ShieldCheck },
  { id: 'Heart', icon: Heart },
  { id: 'TrendingUp', icon: TrendingUp },
  { id: 'Trophy', icon: Trophy },
  { id: 'Target', icon: Target },
  { id: 'Zap', icon: Zap },
  { id: 'Scale', icon: Scale },
  { id: 'Briefcase', icon: Briefcase }
];

const ICON_MAP: Record<string, any> = Object.fromEntries(ICON_OPTIONS.map(i => [i.id, i.icon]));

const SOCIAL_ICONS: Record<string, any> = {
  linkedin: Linkedin,
  github: Github,
  facebook: Facebook,
  instagram: Instagram,
  whatsapp: Phone,
  twitter: Twitter
};

/**
 * APN Team Architect - STABILIZED v1.3
 * 
 * High-fidelity command node for the corporate team discovery mesh.
 * Orchestrates page narrative, culture atmosphere, and personnel profiles.
 * UPDATED: Injected Team Story Video orchestration layer.
 */
export default function TeamArchitect() {
  const { toast } = useToast();
  const { user } = useUser();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [activeTab, setActiveTab] = useState('hero');
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessingMember, setIsProcessingMember] = useState(false);
  const [isMemberDialogOpen, setIsMemberDialogOpen] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  
  const videoInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);
  const memberPhotoInputRef = useRef<HTMLInputElement>(null);
  
  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);

  // Registry Sync: Page Configuration
  const { data: configNodes, loading: loadingConfig } = useQueryMesh<any>(
    'managed_content',
    [where('category', '==', 'TEAM'), where('status', '==', 'published'), limit(1)]
  );

  // Registry Sync: Personnel Mesh
  const { data: staff, loading: loadingStaff } = useQueryMesh<any>(
    'staff_members',
    [where('isPublic', '==', true), where('isDeleted', '==', false)]
  );

  const teamNode = configNodes[0];

  const [form, setForm] = useState<any>({
    id: '',
    teamHero: { badge: 'OUR PEOPLE. OUR STRENGTH.', title: '', subtitle: '' },
    teamStats: [],
    teamCulture: {
      title: 'Our Culture',
      subtitle: 'A positive, creative and growth-driven environment.',
      image: '',
      values: []
    },
    backgroundConfig: {
      type: 'gradient',
      imageUrl: '',
      showDots: true,
      overlayOpacity: 0.4
    },
    teamStoryVideo: ''
  });

  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [memberForm, setMemberForm] = useState({
    name: '',
    designation: '',
    bio: '',
    photoURL: '',
    category: 'core-team',
    displayOrder: 0,
    socialMesh: {
      linkedin: { url: '', isVisible: true },
      github: { url: '', isVisible: true },
      twitter: { url: '', isVisible: true }
    }
  });

  useEffect(() => {
    if (teamNode) {
      setForm({
        ...form,
        id: teamNode.id,
        ...teamNode.metadata
      });
    }
  }, [teamNode]);

  const handleSavePageConfig = async () => {
    if (!user || !canManage) return;
    setIsSaving(true);
    try {
      const metadata = {
        teamHero: form.teamHero,
        teamStats: form.teamStats,
        teamCulture: form.teamCulture,
        backgroundConfig: form.backgroundConfig,
        teamStoryVideo: form.teamStoryVideo
      };

      const result = await stabilizeManagedNode({
        id: form.id || teamNode?.id,
        title: 'Team Page Configuration',
        category: 'TEAM',
        status: 'published',
        metadata
      });
      if (result.success) {
        toast({ title: "Registry Stabilized", description: "Team page architecture updated." });
        if (!form.id) setForm((prev: any) => ({ ...prev, id: result.id }));
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>, path: string) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploadProgress(prev => ({ ...prev, [path]: 1 }));
    const formData = new FormData();
    formData.append('file', file);

    try {
      const isVideo = file.type.startsWith('video/');
      const result = await propagateMediaToRemote(formData, isVideo ? 'MEDIA' : 'BRANDING');
      
      if (result.success && result.url) {
        if (path === 'teamStoryVideo') {
          setForm((prev: any) => ({ ...prev, teamStoryVideo: result.url }));
        } else if (path === 'member.photoURL') {
          setMemberForm(prev => ({ ...prev, photoURL: result.url }));
        } else {
          const keys = path.split('.');
          setForm((prev: any) => {
            const next = { ...prev };
            let current = next;
            for (let i = 0; i < keys.length - 1; i++) {
              current = current[keys[i]];
            }
            current[keys[keys.length - 1]] = result.url;
            return next;
          });
        }
        toast({ title: "Binary Node Synchronized" });
      }
    } finally {
      setUploadProgress(prev => ({ ...prev, [path]: 0 }));
      if (e.target) e.target.value = '';
    }
  };

  const handleOpenMemberDialog = (member: any = null) => {
    if (member) {
      setSelectedMember(member);
      setMemberForm({
        name: member.name || '',
        designation: member.designation || '',
        bio: member.bio || '',
        photoURL: member.photoURL || '',
        category: member.category || 'core-team',
        displayOrder: member.displayOrder || 0,
        socialMesh: {
          linkedin: { url: member.socialMesh?.linkedin?.url || '', isVisible: true },
          github: { url: member.socialMesh?.github?.url || '', isVisible: true },
          twitter: { url: member.socialMesh?.twitter?.url || '', isVisible: true }
        }
      });
    } else {
      setSelectedMember(null);
      setMemberForm({
        name: '', designation: '', bio: '', photoURL: '', category: 'core-team', displayOrder: 0,
        socialMesh: {
          linkedin: { url: '', isVisible: true },
          github: { url: '', isVisible: true },
          twitter: { url: '', isVisible: true }
        }
      });
    }
    setIsMemberDialogOpen(true);
  };

  const handleSaveMember = async () => {
    if (!user || !memberForm.name) return;
    setIsProcessingMember(true);
    try {
      const res = await updateHRParameters(selectedMember?.id || `new_${Date.now()}`, {
        ...memberForm,
        role: memberForm.designation,
        isActive: true
      } as any);
      
      if (res.success) {
        toast({ title: "Profile Stabilized", description: "Identity node updated in the registry." });
        setIsMemberDialogOpen(false);
      }
    } finally {
      setIsProcessingMember(false);
    }
  };

  const addStat = () => {
    setForm((prev: any) => ({
      ...prev,
      teamStats: [...(prev.teamStats || []), { label: 'Metric', value: '0', icon: 'Zap' }]
    }));
  };

  const addCultureValue = () => {
    setForm((prev: any) => ({
      ...prev,
      teamCulture: {
        ...prev.teamCulture,
        values: [...(prev.teamCulture.values || []), { title: 'Value', desc: '', icon: 'Users' }]
      }
    }));
  };

  if (loadingConfig && !teamNode) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Syncing Architect Mesh...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Team Architect
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Orchestrate the corporate identity mesh and organizational discovery.
          </p>
        </div>
        <Button onClick={handleSavePageConfig} disabled={isSaving} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
          {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
          Stabilize Page
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        <div className="xl:col-span-7 space-y-8">
           <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="bg-secondary/30 p-1.5 rounded-2xl h-auto flex flex-wrap border border-border/50">
                 <TabsTrigger value="hero" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Monitor className="w-4 h-4" /> Hero</TabsTrigger>
                 <TabsTrigger value="stats" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Trophy className="w-4 h-4" /> Stats</TabsTrigger>
                 <TabsTrigger value="personnel" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Users className="w-4 h-4" /> Personnel</TabsTrigger>
                 <TabsTrigger value="culture" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Palette className="w-4 h-4" /> Culture</TabsTrigger>
              </TabsList>

              <div className="mt-8">
                 <TabsContent value="hero" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-8">
                       <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3"><Type className="w-5 h-5" /> Narrative Node</h3>
                       <div className="space-y-6">
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Hero Badge</Label>
                             <Input value={form.teamHero.badge} onChange={e => setForm({...form, teamHero: {...form.teamHero, badge: e.target.value}})} />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Main Heading</Label>
                             <Textarea value={form.teamHero.title} onChange={e => setForm({...form, teamHero: {...form.teamHero, title: e.target.value}})} className="text-xl font-black" />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Hero Subtitle</Label>
                             <Textarea value={form.teamHero.subtitle} onChange={e => setForm({...form, teamHero: {...form.teamHero, subtitle: e.target.value}})} />
                          </div>
                       </div>

                       <div className="pt-10 border-t border-border/20 space-y-6">
                          <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                             <Video className="w-4 h-4" /> Team Story Protocol (Video)
                          </h4>
                          <div className="flex flex-col md:flex-row items-center gap-8 p-8 bg-secondary/5 rounded-[2.5rem] border border-border/50">
                             <div className="relative group/video shrink-0">
                                <div className="w-40 h-24 rounded-2xl bg-background border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative transition-all duration-500 group-hover:scale-105">
                                   {form.teamStoryVideo ? (
                                      <div className="w-full h-full relative bg-slate-900 flex items-center justify-center">
                                         <Film className="w-8 h-8 text-primary/40" />
                                         <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="p-2 rounded-full bg-primary/20 backdrop-blur-sm border border-primary/40">
                                               <Play className="w-3 h-3 text-primary fill-current" />
                                            </div>
                                         </div>
                                      </div>
                                   ) : (
                                      <Video className="w-8 h-8 text-muted-foreground/20" />
                                   )}
                                   {uploadProgress['teamStoryVideo'] > 0 && (
                                      <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20">
                                         <Loader2 className="w-5 h-5 animate-spin text-primary" />
                                         <span className="text-[8px] font-black">{Math.round(uploadProgress['teamStoryVideo'])}%</span>
                                      </div>
                                   )}
                                </div>
                                <button 
                                   type="button"
                                   onClick={() => videoInputRef.current?.click()} 
                                   className="absolute -bottom-2 -right-2 p-2.5 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30"
                                >
                                   <Upload className="w-4 h-4" />
                                </button>
                                <input ref={videoInputRef} type="file" className="hidden" accept="video/*" onChange={e => handleAssetUpload(e, 'teamStoryVideo')} />
                             </div>
                             <div className="flex-1 space-y-2 text-center md:text-left">
                                <p className="text-sm font-black uppercase">Story Narrative Video</p>
                                <p className="text-[10px] font-medium text-muted-foreground uppercase leading-relaxed tracking-wider opacity-60">
                                   High-fidelity narrative node for the "Our Team Story" interaction. Max 20MB.
                                </p>
                                {form.teamStoryVideo && (
                                   <div className="flex items-center gap-3 pt-2">
                                      <Badge variant="outline" className="text-[7px] font-mono opacity-60 truncate max-w-[150px]">
                                         {form.teamStoryVideo.split('/').pop()}
                                      </Badge>
                                      <button 
                                         type="button"
                                         onClick={() => setForm(f => ({...f, teamStoryVideo: ''}))}
                                         className="text-[8px] font-black uppercase text-destructive hover:underline"
                                      >
                                         Purge
                                      </button>
                                   </div>
                                )}
                             </div>
                          </div>
                       </div>
                    </Card>
                 </TabsContent>

                 <TabsContent value="stats" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-10">
                       <div className="flex justify-between items-center">
                          <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3"><Trophy className="w-5 h-5" /> Telemetry Bar</h3>
                          <Button variant="ghost" onClick={addStat} className="text-[10px] font-black uppercase gap-2">
                             <Plus className="w-4 h-4" /> Add Node
                          </Button>
                       </div>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {(form.teamStats || []).map((stat: any, idx: number) => (
                            <div key={idx} className="p-6 bg-secondary/5 rounded-3xl border border-border/50 space-y-4 relative group">
                               <div className="grid grid-cols-3 gap-4">
                                  <div className="space-y-2">
                                     <Label className="text-[8px] font-black uppercase opacity-40">Icon</Label>
                                     <Select value={stat.icon} onValueChange={v => {
                                       const s = [...form.teamStats]; s[idx].icon = v; setForm({...form, teamStats: s});
                                     }}>
                                        <SelectTrigger className="h-10 p-2"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                           {Object.keys(ICON_MAP).map(icon => <SelectItem key={icon} value={icon}><div className="flex items-center gap-2">{React.createElement(ICON_MAP[icon], { className: "w-3 h-3" })} <span className="text-[9px] font-bold">{icon}</span></div></SelectItem>)}
                                        </SelectContent>
                                     </Select>
                                  </div>
                                  <div className="col-span-2 space-y-2">
                                     <Label className="text-[8px] font-black uppercase opacity-40">Value</Label>
                                     <Input value={stat.value} onChange={e => { const s = [...form.teamStats]; s[idx].value = e.target.value; setForm({...form, teamStats: s}); }} className="h-10" />
                                  </div>
                               </div>
                               <div className="space-y-2">
                                  <Label className="text-[8px] font-black uppercase opacity-40">Label</Label>
                                  <Input value={stat.label} onChange={e => { const s = [...form.teamStats]; s[idx].label = e.target.value; setForm({...form, aboutStats: s}); }} className="h-10" />
                               </div>
                               <button onClick={() => setForm({...form, teamStats: form.teamStats.filter((_: any, i: number) => i !== idx)})} className="absolute top-2 right-2 p-1 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-3.5 h-3.5" /></button>
                            </div>
                          ))}
                       </div>
                    </Card>
                 </TabsContent>

                 <TabsContent value="personnel" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-8">
                       <div className="flex justify-between items-center">
                          <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3"><Users className="w-5 h-5" /> Personnel Mesh</h3>
                          <Button onClick={() => handleOpenMemberDialog()} className="h-10 px-6 rounded-xl font-black uppercase text-[10px] gap-2">
                             <Plus className="w-4 h-4" /> Add Profile
                          </Button>
                       </div>
                       
                       <div className="space-y-3">
                          {loadingStaff ? (
                             <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
                          ) : staff.map((member: any) => (
                             <div key={member.id} className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all group">
                                <div className="flex items-center gap-4">
                                   <Avatar className="h-12 w-12 border-2 border-primary/10 rounded-xl">
                                      <AvatarImage src={member.photoURL} className="object-cover" />
                                      <AvatarFallback className="font-black bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                                   </Avatar>
                                   <div>
                                      <p className="font-bold text-sm leading-tight">{member.name}</p>
                                      <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-1">{member.designation} • {member.category}</p>
                                   </div>
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => handleOpenMemberDialog(member)} className="rounded-xl h-10 w-10 hover:bg-primary/10 hover:text-primary">
                                   <Edit3 className="w-4 h-4" />
                                </Button>
                             </div>
                          ))}
                       </div>
                    </Card>
                 </TabsContent>

                 <TabsContent value="culture" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-12">
                       <div className="space-y-8">
                          <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3"><Palette className="w-5 h-5" /> Culture Atmosphere</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                             <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase opacity-60">Section Title</Label>
                                <Input value={form.teamCulture.title} onChange={e => setForm({...form, teamCulture: {...form.teamCulture, title: e.target.value}})} />
                             </div>
                             <div className="space-y-2 col-span-full">
                                <Label className="text-[10px] font-black uppercase opacity-60">Culture Narrative</Label>
                                <Textarea value={form.teamCulture.subtitle} onChange={e => setForm({...form, teamCulture: {...form.teamCulture, subtitle: e.target.value}})} />
                             </div>
                          </div>
                       </div>

                       <div className="pt-10 border-t border-border/20 space-y-8">
                          <h4 className="text-[11px] font-black uppercase tracking-widest text-primary">Atmospheric Visual</h4>
                          <div className="flex flex-col md:flex-row items-center gap-8 p-8 bg-secondary/5 rounded-[2.5rem] border border-border/50">
                             <div className="relative shrink-0">
                                <div className="w-32 h-20 rounded-2xl bg-background border-border/50 overflow-hidden shrink-0">
                                   {form.teamCulture.image && <img src={form.teamCulture.image} className="w-full h-full object-cover" />}
                                </div>
                                <Button variant="outline" size="sm" onClick={() => document.getElementById('culture-upload')?.click()} className="absolute -bottom-2 -right-2 p-2.5 bg-primary text-white rounded-xl shadow-xl hover:scale-110 transition-all z-30">
                                   <Upload className="w-3.5 h-3.5" />
                                </Button>
                                <input id="culture-upload" type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'teamCulture.image')} />
                             </div>
                             <div className="flex-1 space-y-2">
                                <p className="text-sm font-black uppercase">Culture Context Node</p>
                                <p className="text-[10px] font-medium text-muted-foreground uppercase leading-relaxed tracking-wider">High-fidelity visual for the culture section background.</p>
                             </div>
                          </div>
                       </div>

                       <div className="pt-10 border-t border-border/20 space-y-8">
                          <div className="flex justify-between items-center">
                             <h4 className="text-[11px] font-black uppercase tracking-widest text-primary">Core Values Registry</h4>
                             <Button variant="ghost" onClick={addCultureValue} className="text-[9px] font-black uppercase gap-2">
                                <Plus className="w-3.5 h-3.5" /> Add Value
                             </Button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             {form.teamCulture.values?.map((val: any, idx: number) => (
                               <div key={idx} className="p-6 bg-secondary/5 rounded-3xl border border-border/50 space-y-4 relative group">
                                  <div className="flex gap-4 items-end">
                                     <div className="w-12 shrink-0 space-y-2">
                                        <Label className="text-[8px] font-black uppercase opacity-40">Icon</Label>
                                        <Select value={val.icon} onValueChange={v => {
                                          const values = [...form.teamCulture.values]; values[idx].icon = v; setForm({...form, teamCulture: {...form.teamCulture, values}});
                                        }}>
                                           <SelectTrigger className="h-10 p-2"><SelectValue /></SelectTrigger>
                                           <SelectContent>
                                              {Object.keys(ICON_MAP).map(icon => <SelectItem key={icon} value={icon}><div className="flex items-center gap-2">{React.createElement(ICON_MAP[icon], { className: "w-3 h-3" })} <span className="text-[9px] font-bold">{icon}</span></div></SelectItem>)}
                                           </SelectContent>
                                        </Select>
                                     </div>
                                     <div className="flex-1 space-y-2">
                                        <Label className="text-[8px] font-black uppercase opacity-40">Title</Label>
                                        <Input value={val.title} onChange={e => { const values = [...form.teamCulture.values]; values[idx].title = e.target.value; setForm({...form, teamCulture: {...form.teamCulture, values}}); }} className="h-10 text-xs font-bold" />
                                     </div>
                                  </div>
                                  <div className="space-y-2">
                                     <Label className="text-[8px] font-black uppercase opacity-40">Description</Label>
                                     <Textarea value={val.desc} onChange={e => { const values = [...form.teamCulture.values]; values[idx].desc = e.target.value; setForm({...form, teamCulture: {...form.teamCulture, values}}); }} className="min-h-[60px] text-[11px]" />
                                  </div>
                                  <button onClick={() => setForm({...form, teamCulture: {...form.teamCulture, values: form.teamCulture.values.filter((_: any, i: number) => i !== idx)}})} className="absolute top-2 right-2 p-1 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-3.5 h-3.5" /></button>
                               </div>
                             ))}
                          </div>
                       </div>
                    </Card>
                 </TabsContent>
              </div>
           </Tabs>
        </div>

        {/* Live Preview Mesh */}
        <div className="xl:col-span-5 space-y-8">
           <div className="sticky top-24 space-y-8">
              <div className="flex items-center justify-between px-2">
                 <h3 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-3">
                    <Eye className="w-4 h-4" /> Live Projection
                 </h3>
                 <StatusIndicator status={hasPermission(APN_PERMISSIONS.CMS_MANAGE) ? "success" : "pending"} label="Active Sync" showDot />
              </div>

              <div className="p-1 rounded-[3.5rem] bg-secondary/10 border-2 border-border/30 overflow-hidden shadow-3xl">
                 <div className="bg-background rounded-[3.4rem] overflow-hidden scale-[0.45] origin-top h-[1200px] -mb-[650px] pointer-events-none select-none">
                    <TeamPage dataOverride={form} />
                 </div>
              </div>

              <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 space-y-4">
                 <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-primary" />
                    <p className="text-[10px] font-black uppercase text-primary tracking-widest">Calibration Context</p>
                 </div>
                 <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider opacity-80">
                   The preview projections mirror the final stabilized output as seen in the public registry. All edits are temporarily staged until finalization.
                 </p>
              </div>
           </div>
        </div>
      </div>

      {/* Profile Adjudication Dialog */}
      <Dialog open={isMemberDialogOpen} onOpenChange={setIsMemberDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <Users className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">{selectedMember ? 'Edit Profile Node' : 'Initialize Identity'}</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Calibrate the organizational presence for this personnel node.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-10 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-8">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Personnel Full Name</Label>
                      <Input value={memberForm.name} onChange={e => setMemberForm({...memberForm, name: e.target.value})} className="h-12 rounded-xl font-bold" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Designation</Label>
                      <Input value={memberForm.designation} onChange={e => setMemberForm({...memberForm, designation: e.target.value})} />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Category</Label>
                         <Select value={memberForm.category} onValueChange={v => setMemberForm({...memberForm, category: v})}>
                            <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent className="rounded-xl">
                               <SelectItem value="leadership">Leadership Node</SelectItem>
                               <SelectItem value="core-team">Core Team Mesh</SelectItem>
                               <SelectItem value="advisory">Advisory Terminal</SelectItem>
                            </SelectContent>
                         </Select>
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Display Order</Label>
                         <Input type="number" value={memberForm.displayOrder} onChange={e => setMemberForm({...memberForm, displayOrder: parseInt(e.target.value) || 0})} />
                      </div>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Short Narrative (Bio)</Label>
                      <Textarea value={memberForm.bio} onChange={e => setMemberForm({...memberForm, bio: e.target.value})} className="min-h-[100px] rounded-2xl" />
                   </div>
                </div>

                <div className="space-y-10">
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Biometric Visual (Photo)</Label>
                      <div className="flex flex-col items-center gap-6 p-8 bg-secondary/5 rounded-[3rem] border border-border/50 group hover:border-primary/20 transition-all">
                         <div className="relative group/photo shrink-0">
                            <Avatar className="h-40 w-40 rounded-[2.5rem] border-4 border-background shadow-2xl">
                               <AvatarImage src={memberForm.photoURL} className="object-cover" />
                               <AvatarFallback className="text-4xl font-black bg-primary/10 text-primary">{memberForm.name?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            {uploadProgress['member.photoURL'] > 0 && (
                              <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20 rounded-[2.5rem]">
                                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                                <span className="text-[8px] font-black">{Math.round(uploadProgress['member.photoURL'])}%</span>
                              </div>
                            )}
                            <button onClick={() => document.getElementById('member-photo')?.click()} className="absolute -bottom-2 -right-2 p-3 bg-primary text-white rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all"><Camera className="w-5 h-5" /></button>
                            <input id="member-photo" type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'member.photoURL')} />
                         </div>
                         <p className="text-[9px] font-medium text-muted-foreground uppercase text-center leading-relaxed tracking-wider">Registry Visual Node. Optimized to WebP. Max 2MB.</p>
                      </div>
                   </div>

                   <div className="space-y-6 pt-6 border-t border-border/10">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Social Mesh Protocol</h4>
                      <div className="space-y-4">
                         {['linkedin', 'github', 'twitter'].map(type => (
                           <div key={type} className="space-y-2">
                              <Label className="text-[8px] font-black uppercase opacity-40 ml-1">{type}</Label>
                              <div className="relative">
                                 {React.createElement(SOCIAL_ICONS[type] || Globe, { className: "absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/40" })}
                                 <Input 
                                   placeholder="https://..." 
                                   value={(memberForm.socialMesh as any)[type]?.url || ''} 
                                   onChange={e => setMemberForm({
                                     ...memberForm, 
                                     socialMesh: { ...memberForm.socialMesh, [type]: { url: e.target.value, isVisible: true } }
                                   })} 
                                   className="h-10 pl-11 text-xs rounded-xl"
                                 />
                              </div>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20 gap-3">
             <Button variant="ghost" onClick={() => setIsMemberDialogOpen(false)} disabled={isProcessingMember} className="rounded-xl h-12">Abort</Button>
             <Button onClick={handleSaveMember} disabled={isProcessingMember || !memberForm.name} className="px-16 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
                {isProcessingMember ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Profile
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
