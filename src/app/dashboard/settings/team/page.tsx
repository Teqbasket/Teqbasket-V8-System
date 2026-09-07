'use client';

import React, { useState, useRef } from 'react';
import { 
  Users, 
  Settings2, 
  MoreVertical, 
  Loader2, 
  Send, 
  UserCheck2,
  Lock,
  Unlock,
  UserCheck,
  UserMinus,
  Mail,
  Edit3,
  Globe,
  ArrowUpRight,
  ShieldCheck,
  LayoutDashboard,
  Shield,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Camera,
  Upload,
  X,
  UserPlus,
  Target,
  Trophy,
  Contact,
  Fingerprint,
  ArrowLeft,
  Save,
  Building2,
  Linkedin,
  Github,
  Facebook,
  Instagram,
  Eye,
  EyeOff
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS, ALL_APN_ROLES } from '@/core/security/permissions';
import { useUser } from '@/hooks/use-user';
import { unlockUserAccount, lockUserAccount } from '@/app/actions/account-management';
import { 
  deactivateUserNode, 
  reactivateUserNode,
  updateUserPermissions,
  updateUserRoles,
  inviteTeamMember,
  approveStaffMember
} from '@/app/actions/user-management';
import { updateHRParameters } from '@/app/actions/hr-management';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useQueryMesh } from '@/hooks/use-db-client';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { storage } from '@/core/firebase/client';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import type { SocialMesh } from '@/types/domain';

const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2MB

const SOCIAL_TYPES = [
  { id: 'linkedin', label: 'LinkedIn', icon: Linkedin },
  { id: 'github', label: 'GitHub', icon: Github },
  { id: 'facebook', label: 'Facebook', icon: Facebook },
  { id: 'instagram', label: 'Instagram', icon: Instagram },
  { id: 'whatsapp', label: 'WhatsApp', icon: Phone },
];

export default function TeamManagementPage() {
  const { hasPermission } = usePermissions();
  const { user: currentUser } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [isManageDialogOpen, setIsManageDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  // Management State
  const [overrides, setOverrides] = useState<string[]>([]);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [photoURL, setPhotoURL] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    designation: '',
    department: '',
    bio: ''
  });

  const [socialMesh, setSocialMesh] = useState<SocialMesh>({});

  // Invitation Form State
  const [newInvite, setNewInvite] = useState({
    email: '',
    name: '',
    designation: '',
    roles: ['CORE_TEAM']
  });

  const { data: team, loading } = useQueryMesh<any>('staff_members');
  const { data: hrProfiles } = useQueryMesh<any>('hr_employees');
  const { data: invitations } = useQueryMesh<any>('invitations');

  const handleSendInvite = async () => {
    if (!currentUser) return;
    setIsProcessing('invite');
    try {
      const result = await inviteTeamMember(currentUser.uid, newInvite);
      if (result.success) {
        toast({ title: "Invitation Sent", description: `An invite has been sent to ${newInvite.email}.` });
        setIsInviteDialogOpen(false);
        setNewInvite({ email: '', name: '', designation: '', roles: ['CORE_TEAM'] });
      } else {
        toast({ variant: "destructive", title: "Invite Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleApprove = async (member: any) => {
    if (!currentUser) return;
    setIsProcessing(member.id);
    try {
      const result = await approveStaffMember(currentUser.uid, member.id);
      if (result.success) {
        toast({ title: "User Approved", description: "The team member is now active." });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleManageUser = (member: any) => {
    const hr = hrProfiles.find(p => p.id === member.id);
    setSelectedUser(member);
    setOverrides(member.permissions || []);
    setUserRoles(member.roles || []);
    setPhotoURL(member.photoURL || '');
    setProfileForm({
      firstName: hr?.firstName || '',
      lastName: hr?.lastName || '',
      designation: member.designation || '',
      department: hr?.department || 'GENERAL_OPS',
      bio: hr?.bio || ''
    });
    setSocialMesh(hr?.socialMesh || {});
    setUploadProgress(0);
    setIsManageDialogOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedUser) return;

    if (file.size > MAX_PHOTO_SIZE) {
      toast({ variant: "destructive", title: "File too large", description: "Max size is 2MB." });
      return;
    }

    const storagePath = `profile/${selectedUser.id}/avatar`;
    const storageRef = ref(storage, storagePath);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on('state_changed',
      (snapshot) => {
        setUploadProgress((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
      },
      (error) => {
        toast({ variant: "destructive", title: "Upload Failed", description: error.message });
        setUploadProgress(0);
        setIsProcessing(null);
      },
      async () => {
        const url = await getDownloadURL(uploadTask.snapshot.ref);
        setPhotoURL(url);
        setUploadProgress(0);
        toast({ title: "Photo Uploaded", description: "Save changes to apply." });
      }
    );
  };

  const updateSocialLink = (type: string, url: string) => {
    setSocialMesh(prev => ({
      ...prev,
      [type]: { url, isVisible: prev[type as keyof SocialMesh]?.isVisible ?? true }
    }));
  };

  const toggleSocialVisibility = (type: string) => {
    setSocialMesh(prev => ({
      ...prev,
      [type]: { 
        url: prev[type as keyof SocialMesh]?.url || '', 
        isVisible: !(prev[type as keyof SocialMesh]?.isVisible ?? true) 
      }
    }));
  };

  const handleUpdateUserRegistry = async () => {
    if (!currentUser || !selectedUser) return;
    setIsProcessing(selectedUser.id);
    try {
      // MASTER SYNC: Trigger the HR update action which handles the 3-way sync
      const res = await updateHRParameters(selectedUser.id, { 
        photoURL,
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        department: profileForm.department,
        role: profileForm.designation,
        bio: profileForm.bio,
        socialMesh
      } as any);

      await updateUserPermissions(currentUser.uid, selectedUser.id, overrides);
      await updateUserRoles(currentUser.uid, selectedUser.id, userRoles);
      
      if (res.success) {
        toast({ title: "Profile Updated", description: "All registries have been synchronized." });
        setIsManageDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Sync Failed", description: res.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleToggleLock = async (member: any) => {
    if (!currentUser) return;
    setIsProcessing(member.id);
    try {
      if (member.lockedUntil) {
        await unlockUserAccount(member.id, currentUser.uid);
        toast({ title: "Account Unlocked" });
      } else {
        await lockUserAccount(member.id, currentUser.uid, 'Admin Intervention');
        toast({ title: "Account Locked" });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleToggleActive = async (member: any) => {
    if (!currentUser) return;
    setIsProcessing(member.id);
    try {
      if (member.status === 'suspended') {
        await reactivateUserNode(currentUser.uid, member.id);
        toast({ title: "Account Reactivated" });
      } else {
        await deactivateUserNode(currentUser.uid, member.id);
        toast({ title: "Account Deactivated" });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  return (
    <div className="space-y-12 pb-12 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <button 
            onClick={() => router.push('/dashboard/settings')}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors group mb-2"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back
          </button>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Team Members
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Manage staff, roles, and access permissions.
          </p>
        </div>
        <div className="flex gap-4">
          {hasPermission(APN_PERMISSIONS.USERS_CREATE) && (
            <Button onClick={() => setIsInviteDialogOpen(true)} className="gap-2 h-12 rounded-2xl shadow-2xl">
              <UserPlus className="w-5 h-5" /> Send Invite
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="personnel" className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto">
          <TabsTrigger value="personnel" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary font-bold">
            All Staff
          </TabsTrigger>
          <TabsTrigger value="invitations" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary font-bold">
            Pending Invites
          </TabsTrigger>
        </TabsList>

        <TabsContent value="personnel" className="animate-fade-in-up">
          <Card className="border-none glass-card overflow-hidden">
            <CardContent className="p-8">
              {loading ? (
                <div className="flex items-center justify-center p-12"><Loader2 className="w-8 h-8 text-primary animate-spin" /></div>
              ) : (
                <div className="space-y-2">
                  {team.map((member: any) => (
                    <div key={member.id} className={cn(
                      "group flex flex-col xl:flex-row items-start xl:items-center justify-between p-6 rounded-3xl transition-all border border-transparent hover:border-border/50",
                      member.status === 'suspended' ? "bg-secondary/10 opacity-60" : "hover:bg-secondary/20"
                    )}>
                      <div className="flex items-center gap-6">
                        <Avatar className={cn("h-14 w-14 border-2 rounded-xl", member.lockedUntil ? "border-destructive/40" : "border-primary/10")}>
                          <AvatarImage src={member.photoURL} className="object-cover" />
                          <AvatarFallback className="font-black bg-primary/10 text-primary">{member.name?.charAt(0) || 'U'}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-3">
                            <p className="font-bold text-lg leading-none">{member.name || member.email}</p>
                            <div className="flex flex-wrap gap-1">
                              {member.roles?.map((role: string) => (
                                <Badge key={role} variant="outline" className="text-[8px] border-primary/20 text-primary uppercase">{role.replace('_', ' ')}</Badge>
                              ))}
                            </div>
                            {member.status === 'pending_approval' && <Badge variant="warning" className="animate-pulse">Pending Approval</Badge>}
                          </div>
                          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-2">{member.designation} • {member.email}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 mt-4 xl:mt-0">
                        {member.status === 'pending_approval' && (
                          <Button 
                            variant="default" 
                            size="sm" 
                            onClick={() => handleApprove(member)}
                            disabled={isProcessing === member.id}
                            className="text-[10px] font-black uppercase tracking-widest gap-2 bg-green-500 hover:bg-green-600 rounded-xl"
                          >
                            {isProcessing === member.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserCheck2 className="w-3.5 h-3.5" />}
                            Approve User
                          </Button>
                        )}
                        
                        <Link href={`/dashboard/hr/${member.id}`}>
                           <Button variant="ghost" size="sm" className="h-10 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2 border border-border/30 hover:bg-primary/5 hover:text-primary transition-all">
                              <Contact className="w-3.5 h-3.5" /> ID Card
                           </Button>
                        </Link>
                        
                        <Button variant="ghost" size="sm" onClick={() => handleManageUser(member)} className="h-10 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2 bg-secondary/50">
                          <Settings2 className="w-3.5 h-3.5" /> Manage
                        </Button>
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10"><MoreVertical className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-64 glass-card rounded-2xl p-2">
                            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest px-4 py-3">Account Rules</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleToggleLock(member)} className="rounded-xl px-4 py-2 text-xs font-bold gap-3">
                              {member.lockedUntil ? <Unlock className="w-4 h-4 text-primary" /> : <Lock className="w-4 h-4 text-destructive" />}
                              {member.lockedUntil ? 'Unlock Account' : 'Lock Account'}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleToggleActive(member)} className="rounded-xl px-4 py-2 text-xs font-bold gap-3">
                               {member.status === 'suspended' ? <Fingerprint className="w-4 h-4 text-primary" /> : <UserMinus className="w-4 h-4 text-destructive" />}
                               {member.status === 'suspended' ? 'Reactivate' : 'Deactivate'}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-border/30" />
                            <DropdownMenuItem className="rounded-xl px-4 py-2 text-xs font-bold gap-3 text-destructive">
                               <Trash2 className="w-4 h-4" /> Purge User
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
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
               <div className="space-y-4">
                 {invitations?.map((invite: any) => (
                   <div key={invite.id} className="p-6 bg-secondary/5 rounded-3xl border border-border/50 flex items-center justify-between">
                     <div className="flex items-center gap-4">
                       <div className={cn(
                         "w-10 h-10 rounded-xl flex items-center justify-center border",
                         invite.status === 'delivery_failed' ? "bg-destructive/10 border-destructive/20" : "bg-primary/10 border-primary/20"
                       )}>
                         {invite.status === 'delivery_failed' ? (
                           <AlertCircle className="w-5 h-5 text-destructive" />
                         ) : (
                           <Mail className="w-5 h-5 text-primary" />
                         )}
                       </div>
                       <div>
                         <p className="font-bold">{invite.email}</p>
                         <p className="text-[9px] font-black uppercase text-muted-foreground">{invite.name} • {invite.roles?.join(', ')}</p>
                       </div>
                     </div>
                     <div className="flex items-center gap-3">
                        <Badge variant="outline" className="uppercase text-[8px] font-black">{invite.status.replace('_', ' ')}</Badge>
                     </div>
                   </div>
                 ))}
                 {(!invitations || invitations.length === 0) && (
                   <div className="p-12 text-center border-2 border-dashed border-border/30 rounded-3xl opacity-40">
                     <p className="text-xs font-black uppercase tracking-widest">No pending invites</p>
                   </div>
                 )}
               </div>
             </CardContent>
           </Card>
        </TabsContent>
      </Tabs>

      {/* Invite User Dialog */}
      <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
               <Send className="w-8 h-8 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight text-center">Invite Personnel</DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Full Name</label>
              <Input placeholder="John Doe" value={newInvite.name} onChange={e => setNewInvite({...newInvite, name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Email Node</label>
              <Input type="email" placeholder="john@company.com" value={newInvite.email} onChange={e => setNewInvite({...newInvite, email: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Job Title</label>
              <Input placeholder="Lead Developer" value={newInvite.designation} onChange={e => setNewInvite({...newInvite, designation: e.target.value})} />
            </div>
            <div className="space-y-2">
               <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">System Role</label>
               <Select value={newInvite.roles[0]} onValueChange={v => setNewInvite({...newInvite, roles: [v]})}>
                  <SelectTrigger className="rounded-2xl h-11"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {ALL_APN_ROLES.map(role => <SelectItem key={role} value={role}>{role.replace(/_/g, ' ')}</SelectItem>)}
                  </SelectContent>
               </Select>
            </div>
          </div>

          <DialogFooter className="pt-6 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsInviteDialogOpen(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={handleSendInvite} disabled={isProcessing === 'invite' || !newInvite.email} className="px-10 shadow-2xl">
              {isProcessing === 'invite' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : 'Dispatch Invite'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manage User Security Dialog */}
      <Dialog open={isManageDialogOpen} onOpenChange={setIsManageDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
               <Shield className="w-8 h-8 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">Sync Personnel Registry</DialogTitle>
          </DialogHeader>
          
          <div className="py-8 space-y-10 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-6">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                   <Target className="w-4 h-4" /> Personal Profile
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">First Name</Label>
                      <Input value={profileForm.firstName} onChange={e => setProfileForm({...profileForm, firstName: e.target.value})} className="h-11 rounded-xl" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Last Name</Label>
                      <Input value={profileForm.lastName} onChange={e => setProfileForm({...profileForm, lastName: e.target.value})} className="h-11 rounded-xl" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Job Title</Label>
                      <Input value={profileForm.designation} onChange={e => setProfileForm({...profileForm, designation: e.target.value})} className="h-11 rounded-xl" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Department</Label>
                      <Input value={profileForm.department} onChange={e => setProfileForm({...profileForm, department: e.target.value})} className="h-11 rounded-xl" />
                   </div>
                   <div className="space-y-2 md:col-span-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Short Bio</Label>
                      <Textarea value={profileForm.bio} onChange={e => setProfileForm({...profileForm, bio: e.target.value})} className="min-h-[100px] rounded-2xl" placeholder="Describe the professional narrative..." />
                   </div>
                </div>
             </div>

             <div className="space-y-6">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                   <Camera className="w-4 h-4" /> Master Photo Node
                </h4>
                <div className="flex flex-col sm:flex-row items-center gap-8 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                   <div className="relative group">
                      <Avatar className="h-32 w-32 border-4 border-background shadow-2xl rounded-[2rem] overflow-hidden">
                         <AvatarImage src={photoURL} className="object-cover" />
                         <AvatarFallback className="text-4xl font-black bg-primary/5 text-primary">{selectedUser?.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      {uploadProgress > 0 && (
                        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center rounded-[2rem] z-20">
                           <Loader2 className="w-8 h-8 text-primary animate-spin" />
                        </div>
                      )}
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute -bottom-2 -right-2 p-3 bg-primary text-white rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30"
                      >
                         <Upload className="w-5 h-5" />
                      </button>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*" 
                        onChange={handlePhotoUpload} 
                      />
                   </div>
                   <div className="flex-1 space-y-3">
                      <p className="text-sm font-black uppercase">Technical Identity Asset</p>
                      <p className="text-[9px] font-medium text-muted-foreground leading-relaxed uppercase tracking-widest">
                         Upload a standard business photo. This node will propagate to the Homepage Executive Cards and Team Page.
                      </p>
                      {photoURL && (
                        <Button variant="ghost" onClick={() => setPhotoURL('')} className="h-8 px-4 rounded-xl text-destructive hover:bg-destructive/10 text-[9px] font-black uppercase tracking-widest gap-2">
                           <X className="w-3.5 h-3.5" /> Clear Photo
                        </Button>
                      )}
                   </div>
                </div>
             </div>

             <div className="space-y-6">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                   <Globe className="w-4 h-4" /> Social Mesh
                </h4>
                <div className="space-y-4 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                  {SOCIAL_TYPES.map((type) => {
                    const link = socialMesh[type.id as keyof SocialMesh] || { url: '', isVisible: true };
                    return (
                      <div key={type.id} className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-background/50 rounded-2xl border border-border/30">
                        <div className="flex items-center gap-3 w-32 shrink-0">
                           <type.icon className="w-4 h-4 text-primary" />
                           <span className="text-[10px] font-black uppercase tracking-widest">{type.label}</span>
                        </div>
                        <Input 
                          placeholder={`${type.label} URL...`}
                          value={link.url}
                          onChange={(e) => updateSocialLink(type.id, e.target.value)}
                          className="h-10 text-xs"
                        />
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary/20 rounded-xl border border-border/50">
                           <Label htmlFor={`visible-${type.id}`} className="sr-only">Visibility</Label>
                           {link.isVisible ? <Eye className="w-3.5 h-3.5 text-primary" /> : <EyeOff className="w-3.5 h-3.5 text-muted-foreground" />}
                           <Switch 
                            id={`visible-${type.id}`} 
                            checked={link.isVisible} 
                            onCheckedChange={() => toggleSocialVisibility(type.id)}
                           />
                        </div>
                      </div>
                    );
                  })}
                </div>
             </div>

            <div className="space-y-4 pt-10 border-t border-border/20">
               <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                 <Users className="w-4 h-4" /> System Roles
               </h4>
               <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                 {ALL_APN_ROLES.map(role => (
                   <div key={role} className="flex items-center space-x-3 p-4 bg-secondary/10 rounded-2xl hover:bg-primary/5 transition-all cursor-pointer">
                      <Checkbox 
                        id={`role-${role}`} 
                        checked={userRoles.includes(role)} 
                        onCheckedChange={(checked) => {
                          if (checked) setUserRoles([...userRoles, role]);
                          else setUserRoles(userRoles.filter(r => r !== role));
                        }}
                      />
                      <label htmlFor={`role-${role}`} className="text-[9px] font-black uppercase tracking-widest cursor-pointer leading-tight flex-1">
                        {role.replace('_', ' ')}
                      </label>
                   </div>
                 ))}
               </div>
            </div>

            <div className="space-y-4 pt-10 border-t border-border/20">
              <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                <Lock className="w-4 h-4" /> Permission Overrides
              </h4>
              <p className="text-[10px] font-medium text-muted-foreground italic mb-4">Grant specific rights to this identity node.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.values(APN_PERMISSIONS).map(perm => (
                  <div key={perm} className="flex items-center space-x-3 p-3 bg-secondary/10 rounded-2xl hover:bg-secondary/20 transition-all">
                    <Checkbox 
                      id={perm} 
                      checked={overrides.includes(perm)} 
                      onCheckedChange={(checked) => {
                        if (checked) setOverrides([...overrides, perm]);
                        else setOverrides(overrides.filter(p => p !== perm));
                      }}
                    />
                    <label htmlFor={perm} className="text-[10px] font-bold uppercase tracking-widest cursor-pointer flex-1">
                      {perm.replace(/\./g, ' ')}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsManageDialogOpen(false)} className="rounded-xl">Abort</Button>
            <Button onClick={handleUpdateUserRegistry} disabled={isProcessing === selectedUser?.id} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest">
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Save All Registries
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
