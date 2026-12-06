'use client';

import React, { useState, useRef, useMemo, useEffect } from 'react';
import { 
  Users, 
  User,
  UserPlus, 
  Search, 
  Filter, 
  MoreVertical, 
  Mail, 
  Phone, 
  Globe,
  ArrowUpRight,
  BadgeCheck,
  Clock,
  Briefcase, 
  Plus, 
  X, 
  Loader2, 
  Trash2, 
  Edit3, 
  MapPin, 
  Tag as TagIcon, 
  ShieldAlert, 
  CalendarDays, 
  StickyNote, 
  Zap, 
  ImageIcon, 
  AlertCircle, 
  Upload, 
  Link as LinkIcon, 
  RotateCcw, 
  Terminal, 
  Copy, 
  ExternalLink, 
  ShieldCheck, 
  Shield, 
  Camera, 
  Save, 
  MessageSquare, 
  Lock, 
  Unlock, 
  Target,
  UserCheck,
  CheckCircle2,
  Send,
  Eye,
  EyeOff,
  Linkedin,
  Github,
  Twitter,
  Facebook,
  Smartphone,
  Quote
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS, ALL_APN_ROLES } from '@/core/security/permissions';
import { lockUserAccount, suspendUserAccount, unlockUserAccount } from '@/app/actions/account-management';
import { 
  deactivateUserNode, 
  updateUserPermissions,
  updateUserRoles,
  inviteTeamMember,
  approveStaffMember,
  updateInvitation,
  purgeInvitation
} from '@/app/actions/user-management';
import { updateHRParameters } from '@/app/actions/hr-management';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { where, orderBy } from 'firebase/firestore';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { EmptyState } from '@/components/shared/empty-state';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { optimizeImageToWebP } from '@/lib/image-optimization';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { Checkbox } from '@/components/ui/checkbox';

const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2MB

const SOCIAL_OPTIONS = [
  { id: 'linkedin', label: 'LinkedIn', icon: Linkedin },
  { id: 'github', label: 'GitHub', icon: Github },
  { id: 'twitter', label: 'Twitter', icon: Twitter },
  { id: 'facebook', label: 'Facebook', icon: Facebook },
  { id: 'whatsapp', label: 'WhatsApp', icon: Smartphone }
];

/**
 * APN Team Management Hub - STABILIZED v5.1
 * Forensicially manage personnel profiles, roles, permissions and account standing.
 * RECALIBRATED: Injected Short Introduction node for discovery pop-ups.
 */
export default function TeamManagementPage() {
  const { hasPermission, profile, isLoaded: permissionsLoaded } = usePermissions();
  const { user: currentUser } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [isManageDialogOpen, setIsManageDialogOpen] = useState(false);
  const [isModerationDialogOpen, setIsModerationDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const [overrides, setOverrides] = useState<string[]>([]);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [photoURL, setPhotoURL] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    designation: '',
    department: '',
    category: 'core-team',
    bio: '',
    shortIntro: '',
    isPublic: true,
    displayOrder: 0
  });

  const [modForm, setModForm] = useState({
    days: '7',
    reason: ''
  });

  const [socialMesh, setSocialMesh] = useState<any>({});

  const [inviteForm, setInviteForm] = useState({
    email: '',
    name: '',
    designation: '',
    roles: ['CORE_TEAM']
  });

  const [searchQuery, setSearchQuery] = useState('');

  // REGISTRY SYNC MESH
  const { data: team, loading: loadingTeam } = useQueryMesh<any>('staff_members');
  const { data: hrProfiles } = useQueryMesh<any>('hr_employees');
  const { data: allUsers, loading: loadingUsers } = useQueryMesh<any>('users');
  const { data: invitations, loading: loadingInvites } = useQueryMesh<any>(
    'invitations',
    [where('isDeleted', '==', false)]
  );

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  const pendingInvites = useMemo(() => {
    return invitations.filter((i: any) => i.status === 'pending');
  }, [invitations]);

  const communityMembers = useMemo(() => {
    return allUsers.filter((u: any) => u.roles?.includes('COMMENT_USER'));
  }, [allUsers]);

  const handleSendInvite = async () => {
    if (!currentUser) return;
    setIsProcessing('invite');
    try {
      const result = await inviteTeamMember(currentUser.uid, inviteForm);
      if (result.success) {
        toast({ title: "Invite Sent", description: `An email has been sent to ${inviteForm.email}.` });
        setIsInviteDialogOpen(false);
        setInviteForm({ email: '', name: '', designation: '', roles: ['CORE_TEAM'] });
      } else {
        toast({ variant: "destructive", title: "Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleOpenModeration = (member: any) => {
    setSelectedUser(member);
    setModForm({ days: '7', reason: '' });
    setIsModerationDialogOpen(true);
  };

  const handleSuspend = async () => {
    if (!currentUser || !selectedUser) return;
    setIsProcessing('suspend');
    try {
      const result = await suspendUserAccount(selectedUser.uid, currentUser.uid, parseInt(modForm.days), modForm.reason);
      if (result.success) {
        toast({ title: "Account Suspended", description: `Access restricted for ${modForm.days} days.` });
        setIsModerationDialogOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleBlock = async () => {
    if (!currentUser || !selectedUser || !confirm('Permanently block this identity? This action is forensicially logged.')) return;
    setIsProcessing('block');
    try {
      const result = await lockUserAccount(selectedUser.uid, currentUser.uid, modForm.reason || 'Permanent administrative block.');
      if (result.success) {
        toast({ title: "Account Blocked" });
        setIsModerationDialogOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleUnlock = async (uid: string) => {
    if (!currentUser) return;
    setIsProcessing(uid);
    try {
      const result = await unlockUserAccount(uid, currentUser.uid);
      if (result.success) {
        toast({ title: "Access Restored" });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleApproveIdentityNode = async (uid: string) => {
    if (!currentUser) return;
    setIsProcessing(uid);
    try {
      const result = await approveStaffMember(currentUser.uid, uid);
      if (result.success) {
        toast({ title: "Identity Approved", description: "Personnel node clinically activated." });
      } else {
        toast({ variant: "destructive", title: "Approval Refused", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleManageUser = (member: any) => {
    const hr = hrProfiles.find(p => p.id === member.id || p.id === member.uid);
    const userDoc = allUsers.find(u => u.uid === (member.uid || member.id));
    
    setSelectedUser({ ...member, ...userDoc });
    setOverrides(userDoc?.permissions || []);
    setUserRoles(userDoc?.roles || member.roles || []);
    setPhotoURL(member.photoURL || '');
    
    setProfileForm({
      firstName: hr?.firstName || member.name?.split(' ')[0] || '',
      lastName: hr?.lastName || member.name?.split(' ').slice(1).join(' ') || '',
      designation: member.designation || '',
      department: hr?.department || 'GENERAL_OPS',
      category: member.category || 'core-team',
      bio: hr?.bio || '',
      shortIntro: hr?.shortIntro || member.shortIntro || '',
      isPublic: member.isPublic ?? true,
      displayOrder: member.displayOrder || 0
    });
    
    // Initialize social mesh with isVisible default
    const initialMesh: any = {};
    SOCIAL_OPTIONS.forEach(opt => {
      initialMesh[opt.id] = {
        url: hr?.socialMesh?.[opt.id]?.url || '',
        isVisible: hr?.socialMesh?.[opt.id]?.isVisible ?? true
      };
    });
    setSocialMesh(initialMesh);
    
    setIsManageDialogOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedUser) return;
    setUploadProgress(1);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await propagateMediaToRemote(formData, 'BRANDING');
      if (res.success) setPhotoURL(res.url!);
    } finally { setUploadProgress(0); }
  };

  const handleUpdateUserRegistry = async () => {
    if (!currentUser || !selectedUser) return;
    const targetUid = selectedUser.uid || selectedUser.id;
    setIsProcessing(targetUid);
    try {
      const hrPayload: any = { 
        photoURL,
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        department: profileForm.department,
        role: profileForm.designation,
        category: profileForm.category,
        bio: profileForm.bio,
        shortIntro: profileForm.shortIntro,
        isPublic: profileForm.isPublic,
        displayOrder: profileForm.displayOrder,
        socialMesh: { ...socialMesh }
      };
      
      const results = await Promise.all([
        updateHRParameters(targetUid, hrPayload),
        updateUserPermissions(currentUser.uid, targetUid, overrides),
        updateUserRoles(currentUser.uid, targetUid, userRoles)
      ]);

      const failed = results.find(r => !r.success);
      if (failed) {
        toast({ variant: "destructive", title: "Partial Sync Failure", description: (failed as any).error });
      } else {
        toast({ title: "Node Synchronized", description: "Identity registry stabilized." });
        setIsManageDialogOpen(false);
      }
    } finally { setIsProcessing(null); }
  };

  const handlePurgeInvite = async (token: string) => {
    if (!confirm('Execute clinical removal of this invitation node?')) return;
    setIsProcessing(token);
    try {
      const res = await purgeInvitation(token);
      if (res.success) toast({ title: "Invite Purged" });
    } finally { setIsProcessing(null); }
  };

  const handlePurgeMember = async () => {
    if (!selectedUser || !currentUser || !confirm('Execute clinical removal of this personnel node from the active registry?')) return;
    const targetUid = selectedUser.uid || selectedUser.id;
    setIsProcessing(targetUid);
    try {
      const res = await deactivateUserNode(currentUser.uid, targetUid);
      if (res.success) {
        toast({ title: "Node Purged" });
        setIsManageDialogOpen(false);
      }
    } finally { setIsProcessing(null); }
  };

  const filteredPersonnel = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return team.filter((m: any) => 
      m.name?.toLowerCase().includes(q) || 
      m.email?.toLowerCase().includes(q) ||
      m.designation?.toLowerCase().includes(q)
    );
  }, [team, searchQuery]);

  const isLoadingRegistry = !permissionsLoaded || loadingTeam || loadingUsers || loadingInvites;

  return (
    <div className="space-y-8 md:space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-[0.9] uppercase">
            Personnel Mesh
          </h1>
          <p className="text-muted-foreground text-sm md:text-lg font-medium max-xl">
            Manage corporate identities, technical authorization, and account standing.
          </p>
        </div>
        <div className="flex gap-4">
          {hasPermission(APN_PERMISSIONS.USERS_CREATE) && (
            <Button onClick={() => setIsInviteDialogOpen(true)} className="h-12 rounded-2xl shadow-2xl gap-2 font-black uppercase text-xs">
              <UserPlus className="w-5 h-5" /> Initialize Invitation
            </Button>
          )}
        </div>
      </div>

      <div className="relative w-full max-w-lg">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Query name, role or email..." 
          className="pl-12 h-12 rounded-2xl bg-background/50 border-border/50" 
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
      </div>

      <Tabs defaultValue="personnel" className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 h-auto inline-flex overflow-x-auto">
          <TabsTrigger value="personnel" className="px-8 py-3 rounded-xl data-[state=active]:bg-background font-bold text-[10px] uppercase tracking-widest">
            Staff Registry ({team.length})
          </TabsTrigger>
          <TabsTrigger value="community" className="px-8 py-3 rounded-xl data-[state=active]:bg-background font-bold text-[10px] uppercase tracking-widest">
            Community ({communityMembers.length})
          </TabsTrigger>
          <TabsTrigger value="invitations" className="px-8 py-3 rounded-xl data-[state=active]:bg-background font-bold text-[10px] uppercase tracking-widest">
            Pending Invites ({pendingInvites.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="personnel" className="animate-fade-in-up">
          <Card className="border-none glass-card overflow-hidden">
             <CardContent className="p-8">
                {isLoadingRegistry ? (
                  <div className="flex flex-col items-center justify-center p-24 gap-4 opacity-40">
                    <Loader2 className="animate-spin text-primary w-10 h-10" />
                    <p className="text-[10px] font-black uppercase tracking-widest">Syncing Identity Mesh...</p>
                  </div>
                ) : filteredPersonnel.length === 0 ? (
                  <EmptyState icon={Users} title="No Members Resolved" description="Registry node quiescent for the current query." />
                ) : (
                  <div className="space-y-2">
                    {filteredPersonnel.map((member: any) => (
                      <div key={member.id} className={cn(
                        "group flex flex-col xl:flex-row items-start xl:items-center justify-between p-6 rounded-[2.5rem] transition-all border-2 border-transparent",
                        member.status === 'suspended' ? "bg-destructive/5 border-destructive/10 opacity-80" : "bg-secondary/5 hover:border-primary/40 hover:bg-background shadow-sm hover:shadow-2xl"
                      )}>
                        <div className="flex items-center gap-6">
                           <div className="relative">
                              <Avatar className="h-16 w-16 border-2 border-primary/10 rounded-2xl shadow-lg">
                                 <AvatarImage src={normalizeStorageUrl(member.photoURL)} className="object-cover" />
                                 <AvatarFallback className="font-black bg-primary/10 text-primary text-xl">{member.name?.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <div className="absolute -bottom-1 -right-1">
                                 <StatusIndicator status={member.status} label="" showDot={true} className="p-0 bg-background border-2 border-background" />
                              </div>
                           </div>
                           <div>
                              <div className="flex items-center gap-3">
                                 <p className="font-black text-xl tracking-tight uppercase leading-none group-hover:text-primary transition-colors">{member.name}</p>
                                 <Badge variant="outline" className="text-[8px] font-mono opacity-60 uppercase">{member.displayId || member.uid?.slice(0, 8)}</Badge>
                                 {!member.isPublic && <Badge variant="secondary" className="text-[7px] font-black uppercase bg-orange-500/10 text-orange-600 border-none px-2 h-5"><EyeOff className="w-3 h-3 mr-1" /> PRIVATE</Badge>}
                              </div>
                              <div className="flex flex-wrap items-center gap-4 mt-2 text-[10px] font-black uppercase text-muted-foreground tracking-widest">
                                 <span className="flex items-center gap-1.5"><Briefcase className="w-3.5 h-3.5 text-primary" /> {member.designation}</span>
                                 <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-primary" /> {member.email || allUsers.find(u => u.uid === member.uid)?.email}</span>
                              </div>
                           </div>
                        </div>
                        <div className="flex items-center gap-3 mt-6 xl:mt-0">
                           {member.status === 'pending_approval' && hasPermission(APN_PERMISSIONS.USERS_UPDATE) && (
                             <Button onClick={() => handleApproveIdentityNode(member.uid)} disabled={isProcessing === member.uid} className="bg-green-600 hover:bg-green-700 h-10 px-6 rounded-xl text-[10px] font-black uppercase gap-2 shadow-xl">
                                {isProcessing === member.uid ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                                Approve Node
                             </Button>
                           )}

                           <Link href={`/dashboard/hr/${member.uid || member.id}`}>
                              <Button variant="outline" size="sm" className="rounded-xl h-10 px-5 gap-2 font-black uppercase text-[10px] tracking-widest border-border/50">
                                 <User className="w-4 h-4" /> View Profile
                              </Button>
                           </Link>
                           
                           {member.status === 'suspended' ? (
                             <Button onClick={() => handleUnlock(member.uid || member.id)} className="bg-green-600 hover:bg-green-700 h-10 px-6 rounded-xl text-[10px] font-black uppercase gap-2 shadow-xl">
                               <Unlock className="w-4 h-4" /> Restore Access
                             </Button>
                           ) : (
                             <Button variant="ghost" size="icon" onClick={() => handleOpenModeration(member)} className="text-destructive hover:bg-destructive/5 h-10 w-10 rounded-xl border border-destructive/20" title="Sanction Identity">
                               <ShieldAlert className="w-5 h-5" />
                             </Button>
                           )}
                           
                           <Button 
                             onClick={() => handleManageUser(member)} 
                             className="h-10 px-8 rounded-xl text-[10px] font-black uppercase tracking-widest bg-primary text-white shadow-xl gap-2"
                           >
                              <Edit3 className="w-4 h-4" /> Manage
                           </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
             </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="community" className="animate-fade-in-up">
           <Card className="border-none glass-card">
              <CardContent className="p-8">
                 {communityMembers.length === 0 ? (
                   <EmptyState icon={MessageSquare} title="No Members Resolved" description="No identity nodes with the restricted Community role were resolved." />
                 ) : (
                   <div className="space-y-4">
                      {communityMembers.map((u: any) => (
                        <div key={u.uid} className={cn(
                          "flex items-center justify-between p-6 rounded-[2rem] border transition-all",
                          u.status === 'suspended' ? "bg-destructive/5 border-destructive/20" : "bg-secondary/5 border-transparent hover:border-primary/20"
                        )}>
                           <div className="flex items-center gap-4">
                              <Avatar className="h-12 w-12 border-2 rounded-xl shadow-md">
                                 <AvatarImage src={normalizeStorageUrl(u.photoURL)} />
                                 <AvatarFallback className="font-black bg-primary/5 text-primary">{u.displayName?.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <div>
                                 <div className="flex items-center gap-3">
                                    <p className="font-black text-lg uppercase tracking-tight leading-none">{u.displayName || u.email}</p>
                                    <StatusIndicator status={u.status} label={u.status} />
                                 </div>
                                 <p className="text-[10px] font-mono opacity-60 uppercase mt-1.5">{u.email}</p>
                              </div>
                           </div>
                           <div className="flex gap-2">
                              {u.status === 'suspended' ? (
                                <Button onClick={() => handleUnlock(u.uid)} variant="outline" className="h-10 px-6 rounded-xl border-green-500/20 text-green-600 hover:bg-green-500/5 font-black uppercase text-[10px]">
                                   <Unlock className="w-4 h-4 mr-2" /> Restore Access
                                </Button>
                              ) : (
                                <Button variant="ghost" size="icon" onClick={() => handleOpenModeration(u)} className="h-10 w-10 rounded-xl text-destructive hover:bg-destructive/5 border border-destructive/20">
                                   <ShieldAlert className="w-4 h-4" />
                                </Button>
                              )}
                              <Button variant="ghost" onClick={() => handleManageUser(u)} className="h-10 px-6 rounded-xl text-[10px] font-black uppercase bg-secondary/50">Edit Mesh</Button>
                           </div>
                        </div>
                      ))}
                   </div>
                 )}
              </CardContent>
           </Card>
        </TabsContent>

        <TabsContent value="invitations" className="animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden">
             <CardContent className="p-8">
               {pendingInvites.length === 0 ? (
                 <EmptyState icon={Mail} title="No Pending Invites" description="All dispatched invitations have reached their terminus." />
               ) : (
                 <div className="space-y-4">
                    {pendingInvites.map((inv: any) => (
                      <div key={inv.id} className="flex items-center justify-between p-6 bg-secondary/5 rounded-[2rem] border border-border/50 group hover:border-primary/20 transition-all">
                        <div className="flex items-center gap-6">
                           <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 group-hover:scale-110 transition-transform"><Send className="w-6 h-6 text-primary" /></div>
                           <div>
                              <p className="font-black text-lg uppercase tracking-tight leading-none">{inv.name || inv.email}</p>
                              <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-2">
                                 {inv.designation} • Expires {inv.expiresAt ? format(inv.expiresAt.toDate(), 'MMM dd, HH:mm') : '---'}
                              </p>
                           </div>
                        </div>
                        <div className="flex gap-2">
                           <Button variant="ghost" size="icon" onClick={() => handlePurgeInvite(inv.id)} disabled={isProcessing === inv.id} className="h-10 w-10 rounded-xl text-destructive hover:bg-destructive/5">
                              {isProcessing === inv.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                           </Button>
                        </div>
                      </div>
                    ))}
                 </div>
               )}
             </CardContent>
           </Card>
        </TabsContent>
      </Tabs>

      {/* --- IDENTITY MANAGEMENT HUB DIALOG --- */}
      <Dialog open={isManageDialogOpen} onOpenChange={setIsManageDialogOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
          <header className="p-8 md:p-12 border-b border-border/30 bg-secondary/5 flex justify-between items-center shrink-0">
             <div className="space-y-1">
                <div className="flex items-center gap-3">
                   <ShieldCheck className="w-5 h-5 text-primary" />
                   <span className="text-[10px] font-black uppercase tracking-widest text-primary">Identity Node Stabilization</span>
                </div>
                <DialogTitle className="text-3xl font-black uppercase tracking-tight">Manage {selectedUser?.name || 'Identity'}</DialogTitle>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsManageDialogOpen(false)} className="rounded-xl h-12 w-12"><X className="w-6 h-6" /></Button>
          </header>

          <Tabs defaultValue="profile" className="flex-1 flex flex-col overflow-hidden">
             <TabsList className="bg-background border-b rounded-none h-14 px-8 gap-8 shrink-0">
                <TabsTrigger value="profile" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Core Profile</TabsTrigger>
                <TabsTrigger value="cms" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">CMS & Visibility</TabsTrigger>
                <TabsTrigger value="rbac" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Access Mesh</TabsTrigger>
             </TabsList>

             <div className="flex-1 overflow-y-auto p-8 md:p-12 space-y-12 custom-scrollbar">
                <TabsContent value="profile" className="space-y-12 mt-0 animate-fade-in-up">
                   {/* 1. Personnel Mesh */}
                   <div className="space-y-8">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-primary flex items-center gap-3"><Users className="w-4 h-4" /> Personnel Mesh</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-10 bg-secondary/5 rounded-[2.5rem] border border-border/50">
                         <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">First Name</Label><Input value={profileForm.firstName} onChange={e => setProfileForm({...profileForm, firstName: e.target.value})} className="h-12 rounded-xl" /></div>
                         <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">Last Name</Label><Input value={profileForm.lastName} onChange={e => setProfileForm({...profileForm, lastName: e.target.value})} className="h-12 rounded-xl" /></div>
                         <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">Designation</Label><Input value={profileForm.designation} onChange={e => setProfileForm({...profileForm, designation: e.target.value})} className="h-12 rounded-xl" /></div>
                         <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">Department</Label><Input value={profileForm.department} onChange={e => setProfileForm({...profileForm, department: e.target.value})} className="h-12 rounded-xl" /></div>
                         <div className="space-y-2 col-span-full"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">Professional Bio</Label><Textarea value={profileForm.bio} onChange={e => setProfileForm({...profileForm, bio: e.target.value})} className="min-h-[120px] rounded-3xl" /></div>
                         <div className="space-y-2 col-span-full">
                            <Label className="text-[9px] font-black uppercase text-primary ml-1 flex items-center gap-2">
                               <Quote className="w-3 h-3" /> Registry Intro (Short Summary)
                            </Label>
                            <Input 
                              placeholder="Brief identity summary for discovery pop-ups..." 
                              value={profileForm.shortIntro} 
                              onChange={e => setProfileForm({...profileForm, shortIntro: e.target.value})} 
                              className="h-12 rounded-xl"
                            />
                            <p className="text-[8px] font-bold text-muted-foreground uppercase ml-1 opacity-60 italic">Projects as hover tooltip on desktop cards.</p>
                         </div>
                      </div>
                   </div>

                   {/* 2. Visual Hub */}
                   <div className="space-y-8 pt-6 border-t border-border/10">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-primary flex items-center gap-3"><Camera className="w-4 h-4" /> Biometric Visual</h4>
                      <div className="flex flex-col sm:flex-row items-center gap-10 p-10 bg-secondary/5 rounded-[2.5rem] border border-border/50 group hover:border-primary/20 transition-all">
                         <div className="relative shrink-0">
                            <Avatar className="h-32 w-32 rounded-[2.5rem] border-4 border-background shadow-3xl">
                               <AvatarImage src={normalizeStorageUrl(photoURL)} className="object-cover" />
                               <AvatarFallback className="text-4xl font-black bg-primary/10 text-primary">{selectedUser?.name?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            {uploadProgress > 0 && <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-[2.5rem] z-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>}
                            <button onClick={() => fileInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-3 bg-primary text-white rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30"><Camera className="w-5 h-5" /></button>
                            <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                         </div>
                         <div className="flex-1 space-y-2 text-center sm:text-left">
                            <p className="text-lg font-black uppercase tracking-tight">Identity Photo</p>
                            <p className="text-xs font-medium text-muted-foreground leading-relaxed uppercase tracking-wider opacity-60">High-fidelity binary node for the organizational mesh. Optimized to WebP. Max 2MB.</p>
                         </div>
                      </div>
                   </div>
                </TabsContent>

                <TabsContent value="cms" className="space-y-12 mt-0 animate-fade-in-up">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-8">
                         <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-primary flex items-center gap-3"><Globe className="w-4 h-4" /> Discovery Control</h4>
                         <div className="p-8 bg-secondary/5 rounded-[2.5rem] border border-border/50 space-y-6">
                            <div className="flex items-center justify-between">
                               <div className="space-y-1">
                                  <Label className="text-sm font-black uppercase tracking-tight">Public Visibility</Label>
                                  <p className="text-[10px] font-medium text-muted-foreground uppercase leading-relaxed">Toggle if this node appears on the public Team page.</p>
                               </div>
                               <div className="flex items-center gap-3">
                                  <span className={cn("text-[10px] font-black uppercase tracking-widest", profileForm.isPublic ? "text-green-500" : "text-muted-foreground")}>
                                     {profileForm.isPublic ? 'PUBLISHED' : 'PRIVATE'}
                                  </span>
                                  <Switch checked={profileForm.isPublic} onCheckedChange={c => setProfileForm({...profileForm, isPublic: c})} />
                               </div>
                            </div>
                            
                            <div className="h-px w-full bg-border/40" />

                            <div className="space-y-2">
                               <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Team Category</Label>
                               <Select value={profileForm.category} onValueChange={v => setProfileForm({...profileForm, category: v})}>
                                  <SelectTrigger className="h-11 rounded-xl bg-background border-border/50">
                                     <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent className="rounded-xl">
                                     <SelectItem value="leadership">LEADERSHIP HUB</SelectItem>
                                     <SelectItem value="core-team">CORE TEAM MESH</SelectItem>
                                     <SelectItem value="advisory">ADVISORY TERMINAL</SelectItem>
                                  </SelectContent>
                               </Select>
                            </div>

                            <div className="space-y-2">
                               <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Display Rank (Order)</Label>
                               <Input type="number" value={profileForm.displayOrder} onChange={e => setProfileForm({...profileForm, displayOrder: parseInt(e.target.value) || 0})} className="h-11 rounded-xl bg-background" />
                               <p className="text-[8px] font-bold text-muted-foreground uppercase ml-1 italic">Lower numbers are prioritized in discovery.</p>
                            </div>
                         </div>
                      </div>

                      <div className="space-y-8">
                         <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-primary flex items-center gap-3"><LinkIcon className="w-4 h-4" /> Social Mesh Protocol</h4>
                         <div className="p-8 bg-secondary/5 rounded-[2.5rem] border border-border/50 space-y-4">
                            {SOCIAL_OPTIONS.map(opt => (
                               <div key={opt.id} className="space-y-2 group">
                                  <div className="flex justify-between items-center px-1">
                                     <Label className="text-[8px] font-black uppercase tracking-widest opacity-40">{opt.label}</Label>
                                     <div className="flex items-center gap-2">
                                        <span className="text-[7px] font-black text-muted-foreground uppercase">{socialMesh[opt.id]?.isVisible ? 'VISIBLE' : 'HIDDEN'}</span>
                                        <Checkbox 
                                          checked={socialMesh[opt.id]?.isVisible} 
                                          onCheckedChange={c => setSocialMesh({ ...socialMesh, [opt.id]: { ...socialMesh[opt.id], isVisible: !!c } })}
                                        />
                                     </div>
                                  </div>
                                  <div className="relative">
                                     <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/30 group-hover:text-primary transition-colors">
                                        <opt.icon className="w-3.5 h-3.5" />
                                     </div>
                                     <Input 
                                       placeholder="https://..." 
                                       className="h-10 pl-10 rounded-xl bg-background text-[10px] font-mono" 
                                       value={socialMesh[opt.id]?.url || ''}
                                       onChange={e => setSocialMesh({ ...socialMesh, [opt.id]: { ...socialMesh[opt.id], url: e.target.value } })}
                                     />
                                  </div>
                               </div>
                            ))}
                         </div>
                      </div>
                   </div>
                </TabsContent>

                <TabsContent value="rbac" className="space-y-12 mt-0 animate-fade-in-up">
                   {/* 3. Authorization Protocols */}
                   <div className="space-y-8">
                      <div className="flex items-center justify-between">
                         <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-primary flex items-center gap-3"><Lock className="w-4 h-4" /> Access Mesh Authorization</h4>
                         <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest border-primary/20">RBAC SECURED</Badge>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                        {ALL_APN_ROLES.map(role => (
                          <div 
                            key={role} 
                            onClick={() => setUserRoles(prev => prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role])}
                            className={cn(
                              "p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3",
                              userRoles.includes(role) ? "bg-primary/5 border-primary shadow-lg" : "bg-secondary/5 border-transparent hover:border-border/30"
                            )}
                          >
                            <Checkbox checked={userRoles.includes(role)} />
                            <span className="text-[9px] font-black uppercase tracking-widest">{role.replace('_', ' ')}</span>
                          </div>
                        ))}
                      </div>
                   </div>

                   <div className="p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 flex flex-col md:flex-row items-center justify-between gap-8">
                      <div className="flex items-center gap-6">
                         <div className="w-14 h-14 bg-destructive/10 rounded-2xl flex items-center justify-center border border-destructive/20 text-destructive shadow-inner">
                            <Trash2 className="w-7 h-7" />
                         </div>
                         <div className="space-y-1">
                            <p className="text-lg font-black uppercase tracking-tight text-destructive">Clinical Removal</p>
                            <p className="text-sm font-medium text-muted-foreground">Terminate this identity node from the active staff mesh.</p>
                         </div>
                      </div>
                      <Button variant="outline" onClick={handlePurgeMember} className="rounded-xl border-destructive/20 text-destructive hover:bg-destructive/5 h-11 px-8 font-black uppercase text-[10px] tracking-widest">
                         Execute Purge
                      </Button>
                   </div>
                </TabsContent>
             </div>

             <footer className="p-8 md:p-12 border-t border-border/30 bg-secondary/5 gap-3 shrink-0 flex justify-between items-center">
                <div className="flex gap-4">
                   <Button variant="ghost" onClick={() => setIsManageDialogOpen(false)} className="rounded-xl h-12 px-10">Abort</Button>
                </div>
                <Button 
                   onClick={handleUpdateUserRegistry} 
                   disabled={isProcessing !== null || uploadProgress > 0} 
                   className="px-16 shadow-3xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white"
                >
                   {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                   Synchronize Registry
                </Button>
             </footer>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* --- MODERATION DIALOG --- */}
      <Dialog open={isModerationDialogOpen} onOpenChange={setIsModerationDialogOpen}>
        <DialogContent className="glass-card border-none max-xl rounded-[2.5rem] p-12 shadow-3xl">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-destructive/10 rounded-[2rem] flex items-center justify-center border border-destructive/20 mx-auto">
                <ShieldAlert className="w-10 h-10 text-destructive" />
             </div>
             <DialogTitle className="text-3xl font-black uppercase tracking-tight">Identity Sanction</DialogTitle>
             <DialogDescription className="text-center font-medium">Record a clinical sanction for {selectedUser?.displayName || selectedUser?.name}.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-8">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Sanction Protocol (Duration)</Label>
                <Select value={modForm.days} onValueChange={v => setModForm({...modForm, days: v})}>
                   <SelectTrigger className="h-12 rounded-xl bg-secondary/10"><SelectValue /></SelectTrigger>
                   <SelectContent className="rounded-xl">
                      <SelectItem value="1">1 Day - Immediate Terminus</SelectItem>
                      <SelectItem value="7">7 Days - Extended Suspension</SelectItem>
                      <SelectItem value="30">30 Days - Tactical Hold</SelectItem>
                      <SelectItem value="365">Permanent Lock (Manual Restoration Required)</SelectItem>
                   </SelectContent>
                </Select>
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Audit Narrative (Reason)</Label>
                <Textarea 
                  placeholder="Define protocol violation for the forensic ledger..." 
                  value={modForm.reason} 
                  onChange={e => setModForm({...modForm, reason: e.target.value})} 
                  className="min-h-[120px] rounded-3xl bg-secondary/10" 
                />
             </div>

             <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4">
                <AlertCircle className="w-6 h-6 text-primary shrink-0 mt-0.5" />
                <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                  Sanctions are recorded in the global audit mesh and are visible to administrative personnel.
                </p>
             </div>
          </div>

          <DialogFooter className="gap-3 border-t border-border/10 pt-8">
             <Button variant="ghost" onClick={() => setIsModerationDialogOpen(false)} className="rounded-xl">Abort</Button>
             <div className="flex-1 flex gap-3">
                <Button onClick={handleSuspend} disabled={isProcessing !== null} className="flex-1 h-14 rounded-2xl font-black uppercase text-xs bg-orange-600 text-white shadow-xl">Suspend</Button>
                <Button onClick={handleBlock} disabled={isProcessing !== null} className="flex-1 h-14 rounded-2xl font-black uppercase text-xs bg-destructive text-white shadow-xl">Block Node</Button>
             </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- INVITATION DIALOG --- */}
      <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12 shadow-3xl">
           <DialogHeader className="space-y-4 text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center border border-primary/20 mx-auto shadow-inner">
                 <Target className="w-10 h-10 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black text-center uppercase tracking-tight leading-none">Initialize Invite</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center">Dispatch a secure onboarding token to a new identity node.</DialogDescription>
           </DialogHeader>
           
           <div className="py-8 space-y-8">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Email Node</Label>
                 <Input placeholder="officer@apnwebworks.ca" value={inviteForm.email} onChange={e => setInviteForm({...inviteForm, email: e.target.value})} className="h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Legal Full Name</Label>
                 <Input placeholder="Registry Name" value={inviteForm.name} onChange={e => setInviteForm({...inviteForm, name: e.target.value})} className="h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Designation (Title)</Label>
                 <Input placeholder="e.g. Technical Architect" value={inviteForm.designation} onChange={e => setInviteForm({...inviteForm, designation: e.target.value})} className="h-12 rounded-xl" />
              </div>
           </div>

           <DialogFooter className="pt-8 border-t border-border/20 gap-3">
              <Button variant="ghost" onClick={() => setIsInviteDialogOpen(false)} className="rounded-xl h-14 px-8">Abort</Button>
              <Button 
                onClick={handleSendInvite} 
                disabled={isProcessing === 'invite' || !inviteForm.email} 
                className="flex-1 shadow-3xl h-14 rounded-2xl font-black uppercase text-xs bg-primary text-white"
              >
                 {isProcessing === 'invite' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />} 
                 Dispatch Handshake
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="pt-20 text-center space-y-6 opacity-30 select-none border-t border-border/20">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4">
            APN BUSINESS OS • REGISTRY COMMAND CENTER • PROTECTED IDENTITY MESH
         </p>
      </div>
    </div>
  );
}
