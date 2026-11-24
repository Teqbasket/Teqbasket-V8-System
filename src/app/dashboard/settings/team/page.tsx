'use client';

import React, { useState, useRef, useMemo, useEffect } from 'react';
import { 
  Users, 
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
  ShieldX,
  Target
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

export default function TeamManagementPage() {
  const { hasPermission, profile, isLoaded: permissionsLoaded } = usePermissions();
  const { user: currentUser } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [isEditInviteDialogOpen, setIsEditInviteDialogOpen] = useState(false);
  const [isManageDialogOpen, setIsManageDialogOpen] = useState(false);
  const [isModerationDialogOpen, setIsModerationDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedInvite, setSelectedInvite] = useState<any>(null);

  const [overrides, setOverrides] = useState<string[]>([]);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [photoURL, setPhotoURL] = useState('');
  const [localPhotoPreview, setLocalPhotoPreview] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    designation: '',
    department: '',
    category: 'core-team',
    bio: ''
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
    if (!currentUser || !selectedUser || !confirm('Permanently block this user?')) return;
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

  const handleManageUser = (member: any) => {
    const hr = hrProfiles.find(p => p.id === member.id || p.id === member.uid);
    setSelectedUser(member);
    setOverrides(member.permissions || []);
    setUserRoles(member.roles || []);
    setPhotoURL(member.photoURL || '');
    setLocalPhotoPreview('');
    setProfileForm({
      firstName: hr?.firstName || '',
      lastName: hr?.lastName || '',
      designation: member.designation || '',
      department: hr?.department || 'GENERAL_OPS',
      category: member.category || 'core-team',
      bio: hr?.bio || ''
    });
    setSocialMesh(hr?.socialMesh || {});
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
    setIsProcessing(selectedUser.uid || selectedUser.id);
    try {
      const hrPayload: any = { 
        photoURL,
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        department: profileForm.department,
        role: profileForm.designation,
        category: profileForm.category,
        bio: profileForm.bio,
        socialMesh: { ...socialMesh }
      };
      await updateHRParameters(selectedUser.uid || selectedUser.id, hrPayload);
      await updateUserPermissions(currentUser.uid, selectedUser.uid || selectedUser.id, overrides);
      await updateUserRoles(currentUser.uid, selectedUser.uid || selectedUser.id, userRoles);
      toast({ title: "Node Synchronized" });
      setIsManageDialogOpen(false);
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

  const isLoadingRegistry = !permissionsLoaded || loadingTeam || loadingUsers || loadingInvites;

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Team Members
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Manage your team registry and community identity nodes.
          </p>
        </div>
        <div className="flex gap-4">
          {hasPermission(APN_PERMISSIONS.USERS_CREATE) && (
            <Button onClick={() => setIsInviteDialogOpen(true)} className="gap-2 h-12 rounded-2xl shadow-2xl">
              <UserPlus className="w-5 h-5" /> Invite Person
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="personnel" className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 h-auto inline-flex overflow-x-auto">
          <TabsTrigger value="personnel" className="px-8 py-3 rounded-xl data-[state=active]:bg-background font-bold">
            Staff Mesh ({team.length})
          </TabsTrigger>
          <TabsTrigger value="community" className="px-8 py-3 rounded-xl data-[state=active]:bg-background font-bold">
            Community ({communityMembers.length})
          </TabsTrigger>
          <TabsTrigger value="invitations" className="px-8 py-3 rounded-xl data-[state=active]:bg-background font-bold">
            Invites ({pendingInvites.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="personnel" className="animate-fade-in-up">
          <Card className="border-none glass-card overflow-hidden">
             <CardContent className="p-8">
                {isLoadingRegistry ? (
                  <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" /></div>
                ) : (
                  <div className="space-y-2">
                    {team.map((member: any) => (
                      <div key={member.id} className={cn(
                        "group flex flex-col xl:flex-row items-start xl:items-center justify-between p-6 rounded-3xl transition-all border border-transparent hover:border-primary/50",
                        member.status === 'suspended' ? "bg-destructive/5 opacity-80" : "hover:bg-secondary/20"
                      )}>
                        <div className="flex items-center gap-6">
                           <Avatar className="h-14 w-14 border-2 rounded-xl">
                              <AvatarImage src={normalizeStorageUrl(member.photoURL)} className="object-cover" />
                              <AvatarFallback className="font-black bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                           </Avatar>
                           <div>
                              <div className="flex items-center gap-3">
                                 <p className="font-bold text-lg leading-none">{member.name}</p>
                                 <StatusIndicator status={member.status} label={member.status} />
                              </div>
                              <p className="text-[10px] font-black uppercase text-muted-foreground mt-2">{member.designation} • {member.email}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-2 mt-4 xl:mt-0">
                           {member.status === 'suspended' ? (
                             <Button onClick={() => handleUnlock(member.id)} className="bg-green-600 h-10 px-6 rounded-xl text-[10px] font-black uppercase">
                               <Unlock className="w-4 h-4 mr-2" /> Restore Access
                             </Button>
                           ) : (
                             <Button variant="ghost" onClick={() => handleOpenModeration(member)} className="text-destructive hover:bg-destructive/5 h-10 px-4 rounded-xl text-[10px] font-black uppercase border border-destructive/20">
                               <Lock className="w-4 h-4 mr-2" /> Moderation
                             </Button>
                           )}
                           <Button variant="ghost" onClick={() => handleManageUser(member)} className="h-10 px-6 rounded-xl text-[10px] font-black uppercase bg-secondary/50">Manage</Button>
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
                   <EmptyState icon={MessageSquare} title="No Members Resolved" description="No identity nodes with the Comment User role were resolved." />
                 ) : (
                   <div className="space-y-4">
                      {communityMembers.map((u: any) => (
                        <div key={u.uid} className={cn(
                          "flex items-center justify-between p-6 rounded-3xl border transition-all",
                          u.status === 'suspended' ? "bg-destructive/5 border-destructive/20" : "bg-secondary/5 border-transparent hover:border-primary/20"
                        )}>
                           <div className="flex items-center gap-4">
                              <Avatar className="h-12 w-12 border-2">
                                 <AvatarImage src={normalizeStorageUrl(u.photoURL)} />
                                 <AvatarFallback className="font-black">{u.displayName?.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <div>
                                 <div className="flex items-center gap-2">
                                    <p className="font-bold">{u.displayName || u.email}</p>
                                    <StatusIndicator status={u.status} label={u.status} />
                                 </div>
                                 <p className="text-[10px] font-mono opacity-60 uppercase">{u.email}</p>
                              </div>
                           </div>
                           <div className="flex gap-2">
                              {u.status === 'suspended' ? (
                                <Button onClick={() => handleUnlock(u.uid)} variant="outline" className="h-10 rounded-xl border-green-500/20 text-green-600 hover:bg-green-500/5">
                                   <Unlock className="w-4 h-4 mr-2" /> Restore Access
                                </Button>
                              ) : (
                                <Button variant="ghost" onClick={() => handleOpenModeration(u)} className="h-10 rounded-xl text-destructive hover:bg-destructive/5 border border-destructive/20">
                                   <ShieldX className="w-4 h-4 mr-2" /> Moderate Node
                                </Button>
                              )}
                              <Button variant="ghost" onClick={() => handleManageUser(u)} className="h-10 rounded-xl bg-secondary/30">Edit Mesh</Button>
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
                 <EmptyState icon={Mail} title="No Pending Invites" description="All dispatched invitations have been resolved." />
               ) : (
                 <div className="space-y-4">
                    {pendingInvites.map((inv: any) => (
                      <div key={inv.id} className="flex items-center justify-between p-6 bg-secondary/5 rounded-3xl border border-border/50 group">
                        <div className="flex items-center gap-4">
                           <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 group-hover:scale-110 transition-transform"><Send className="w-6 h-6 text-primary" /></div>
                           <div><p className="font-bold text-lg">{inv.name || inv.email}</p><p className="text-[10px] font-black uppercase text-muted-foreground">{inv.designation} • Expires {inv.expiresAt ? format(inv.expiresAt.toDate(), 'MMM dd') : '---'}</p></div>
                        </div>
                        <div className="flex gap-2">
                           <Button variant="ghost" size="icon" onClick={() => handlePurgeInvite(inv.id)} className="h-10 w-10 rounded-xl text-destructive"><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </div>
                    ))}
                 </div>
               )}
             </CardContent>
           </Card>
        </TabsContent>
      </Tabs>

      {/* Moderation Dialog */}
      <Dialog open={isModerationDialogOpen} onOpenChange={setIsModerationDialogOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-destructive/10 rounded-2xl flex items-center justify-center border border-destructive/20 mx-auto">
                <ShieldX className="w-10 h-10 text-destructive" />
             </div>
             <DialogTitle className="text-3xl font-black uppercase tracking-tight">Identity Sanction</DialogTitle>
             <DialogDescription className="text-center font-medium">Suspend or block access for identity {selectedUser?.displayName || selectedUser?.email}.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-8">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-primary ml-1">Sanction Duration (Days)</Label>
                <Select value={modForm.days} onValueChange={v => setModForm({...modForm, days: v})}>
                   <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                   <SelectContent className="rounded-xl">
                      <SelectItem value="1">1 Day - Protocol Warning</SelectItem>
                      <SelectItem value="7">7 Days - Temporary Suspension</SelectItem>
                      <SelectItem value="30">30 Days - Tactical Lock</SelectItem>
                   </SelectContent>
                </Select>
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-primary ml-1">Official Narrative (Reason)</Label>
                <Textarea placeholder="Define protocol violation..." value={modForm.reason} onChange={e => setModForm({...modForm, reason: e.target.value})} className="min-h-[120px] rounded-3xl" />
             </div>

             <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4">
                <ShieldAlert className="w-6 h-6 text-primary shrink-0" />
                <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                  Identity sanctions are recorded in the forensic audit ledger. Blocking an account is permanent until manually restored.
                </p>
             </div>
          </div>

          <DialogFooter className="gap-3">
             <Button variant="ghost" onClick={() => setIsModerationDialogOpen(false)} className="rounded-xl">Abort</Button>
             <div className="flex-1 flex gap-3">
                <Button onClick={handleSuspend} disabled={isProcessing !== null} className="flex-1 h-14 rounded-2xl font-black uppercase bg-orange-600 text-white shadow-xl">Suspend</Button>
                <Button onClick={handleBlock} disabled={isProcessing !== null} className="flex-1 h-14 rounded-2xl font-black uppercase bg-destructive text-white shadow-xl">Permanent Block</Button>
             </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Identity Management Dialog */}
      <Dialog open={isManageDialogOpen} onOpenChange={setIsManageDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12 h-[80vh] flex flex-col overflow-hidden">
          <DialogHeader className="space-y-4 shrink-0">
            <DialogTitle className="text-3xl font-black text-center uppercase">Identity Management Hub</DialogTitle>
          </DialogHeader>
          <div className="flex-1 py-8 space-y-12 overflow-y-auto custom-scrollbar pr-4">
             {/* General Info */}
             <div className="space-y-6">
                <Label className="text-[11px] font-black uppercase text-primary tracking-[0.2em]">Personnel Mesh</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60">Legal First Name</Label>
                      <Input value={profileForm.firstName} onChange={e => setProfileForm({...profileForm, firstName: e.target.value})} className="h-11 rounded-xl" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60">Legal Last Name</Label>
                      <Input value={profileForm.lastName} onChange={e => setProfileForm({...profileForm, lastName: e.target.value})} className="h-11 rounded-xl" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60">Designation</Label>
                      <Input value={profileForm.designation} onChange={e => setProfileForm({...profileForm, designation: e.target.value})} className="h-11 rounded-xl" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60">Department</Label>
                      <Input value={profileForm.department} onChange={e => setProfileForm({...profileForm, department: e.target.value})} className="h-11 rounded-xl" />
                   </div>
                </div>
             </div>

             {/* Photos */}
             <div className="space-y-6">
                <Label className="text-[11px] font-black uppercase text-primary tracking-[0.2em]">Biometric visual</Label>
                <div className="flex flex-col sm:flex-row items-center gap-8 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                   <div className="relative group shrink-0">
                      <Avatar className="h-32 w-32 rounded-[2rem] border-4 border-background shadow-2xl">
                         <AvatarImage src={normalizeStorageUrl(localPhotoPreview || photoURL)} className="object-cover" />
                         <AvatarFallback className="text-4xl font-black">{selectedUser?.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      {uploadProgress > 0 && <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-[2rem]"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>}
                      <button onClick={() => fileInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-3 bg-primary text-white rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all"><Camera className="w-5 h-5" /></button>
                      <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                   </div>
                   <div className="flex-1 space-y-1 text-center sm:text-left">
                      <p className="text-sm font-black uppercase">Identity Photo</p>
                      <p className="text-[9px] font-medium text-muted-foreground uppercase leading-relaxed tracking-wider">Registry visual node. Optimized to WebP. Max 2MB.</p>
                      {uploadError && <p className="text-[9px] font-bold text-destructive uppercase mt-1">{uploadError}</p>}
                   </div>
                </div>
             </div>

             {/* Roles */}
             <div className="space-y-6">
                <Label className="text-[11px] font-black uppercase text-primary tracking-[0.2em]">Access mesh Authorization</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {ALL_APN_ROLES.map(role => (
                    <div 
                      key={role} 
                      onClick={() => setUserRoles(prev => prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role])}
                      className={cn(
                        "p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3",
                        userRoles.includes(role) ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent hover:border-primary/20"
                      )}
                    >
                      <Checkbox checked={userRoles.includes(role)} />
                      <span className="text-[9px] font-black uppercase tracking-widest">{role.replace('_', ' ')}</span>
                    </div>
                  ))}
                </div>
             </div>
          </div>
          <DialogFooter className="pt-8 border-t border-border/20 shrink-0">
            <Button variant="ghost" onClick={() => setIsManageDialogOpen(false)} className="rounded-xl">Abort</Button>
            <Button onClick={handleUpdateUserRegistry} disabled={isProcessing !== null || uploadProgress > 0} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
              {isProcessing === selectedUser?.id ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Stabilize Profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Invite Dialog */}
      <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12">
           <DialogHeader className="space-y-4 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                 <Target className="w-8 h-8 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black text-center uppercase">Invite Identity Node</DialogTitle>
           </DialogHeader>
           <div className="py-6 space-y-6">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Email Node</Label>
                 <Input placeholder="officer@apnwebworks.ca" value={inviteForm.email} onChange={e => setInviteForm({...inviteForm, email: e.target.value})} className="h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Full Legal Name</Label>
                 <Input placeholder="Registry Name" value={inviteForm.name} onChange={e => setInviteForm({...inviteForm, name: e.target.value})} className="h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Proposed Job Title</Label>
                 <Input placeholder="e.g. Architect" value={inviteForm.designation} onChange={e => setInviteForm({...inviteForm, designation: e.target.value})} className="h-12 rounded-xl" />
              </div>
           </div>
           <DialogFooter className="pt-8 border-t border-border/20">
              <Button variant="ghost" onClick={() => setIsInviteDialogOpen(false)} className="rounded-xl h-12">Abort</Button>
              <Button onClick={handleSendInvite} disabled={isProcessing === 'invite'} className="px-12 shadow-2xl h-12 rounded-xl font-black uppercase text-xs bg-primary text-white">
                 {isProcessing === 'invite' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} Dispatch Invite
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
