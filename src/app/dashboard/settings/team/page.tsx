'use client';

import React, { useState, useRef, useMemo } from 'react';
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
  EyeOff,
  Phone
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
import { optimizeImageToWebP } from '@/lib/image-optimization';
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

/**
 * Team Management Viewport
 * Manage the team list and update member profiles.
 */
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

  const [overrides, setOverrides] = useState<string[]>([]);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [photoURL, setPhotoURL] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    designation: '',
    department: '',
    bio: ''
  });

  const [socialMesh, setSocialMesh] = useState<SocialMesh>({});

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
        toast({ title: "Invite Sent", description: `An email has been sent to ${newInvite.email}.` });
        setIsInviteDialogOpen(false);
        setNewInvite({ email: '', name: '', designation: '', roles: ['CORE_TEAM'] });
      } else {
        toast({ variant: "destructive", title: "Failed", description: result.error });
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
        toast({ title: "Approved", description: "Team member is now active." });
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
    setUploadError(null);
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

    setUploadError(null);
    setUploadProgress(1);
    const localPreview = URL.createObjectURL(file);
    setPhotoURL(localPreview);

    const storagePath = `profile/${selectedUser.id}/avatar_${Date.now()}.webp`;
    const storageRef = ref(storage, storagePath);
    
    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const uploadTask = uploadBytesResumable(storageRef, optimizedBlob);

      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(Math.max(progress, 1));
        },
        (error) => {
          setUploadError("Upload failed.");
          toast({ variant: "destructive", title: "Upload Failed" });
          setUploadProgress(0);
          setPhotoURL(selectedUser.photoURL || '');
        },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          setPhotoURL(url);
          setUploadProgress(0);
          setUploadError(null);
          toast({ title: "Photo Ready" });
          URL.revokeObjectURL(localPreview);
        }
      );
    } catch (err: any) {
      setUploadError("Processing error.");
      setUploadProgress(0);
    }
  };

  const handleRemovePhoto = () => {
    setPhotoURL('');
    setUploadError(null);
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
    if (uploadProgress > 0) {
      toast({ variant: "warning", title: "Save Blocked", description: "Please wait for photo upload to finish." });
      return;
    }

    setIsProcessing(selectedUser.id);
    try {
      // --- REGISTRY STABILIZATION MESH ---
      // We manually spread the plain object properties from the form state 
      // into the server action payload. This prevents complex Firestore objects 
      // (like Timestamps) from being passed to the server function.
      const hrPayload: any = { 
        photoURL,
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        department: profileForm.department,
        role: profileForm.designation,
        bio: profileForm.bio,
        socialMesh: { ...socialMesh }
      };

      const res = await updateHRParameters(selectedUser.id, hrPayload);

      // These two actions are already handling plain string arrays, so they are safe
      await updateUserPermissions(currentUser.uid, selectedUser.id, overrides);
      await updateUserRoles(currentUser.uid, selectedUser.id, userRoles);
      
      if (res.success) {
        toast({ title: "Changes Saved", description: "Profile has been updated." });
        setIsManageDialogOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Team Members
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Add and manage your team and their access rights.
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
            Team List
          </TabsTrigger>
          <TabsTrigger value="invitations" className="px-8 py-3 rounded-xl data-[state=active]:bg-background font-bold">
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
                        <Avatar className="h-14 w-14 border-2 rounded-xl">
                          <AvatarImage src={member.photoURL} className="object-cover" />
                          <AvatarFallback className="font-black bg-primary/10 text-primary">{member.name?.charAt(0) || 'U'}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-3">
                            <p className="font-bold text-lg leading-none">{member.name || member.email}</p>
                            <div className="flex flex-wrap gap-1">
                              {member.roles?.map((role: string) => (
                                <Badge key={role} variant="outline" className="text-[8px] uppercase">{role.replace('_', ' ')}</Badge>
                              ))}
                            </div>
                          </div>
                          <p className="text-[10px] font-black uppercase text-muted-foreground mt-2">{member.designation} • {member.email}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 mt-4 xl:mt-0">
                        {member.status === 'pending_approval' && (
                          <Button 
                            variant="default" 
                            size="sm" 
                            onClick={() => handleApprove(member)}
                            disabled={isProcessing === member.id}
                            className="text-[10px] font-black uppercase tracking-widest gap-2 bg-green-500 hover:bg-green-600 rounded-xl"
                          >
                            Approve
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => handleManageUser(member)} className="h-10 px-4 rounded-xl text-[9px] font-black uppercase bg-secondary/50">
                          Edit Profile
                        </Button>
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
               {invitations.length === 0 ? (
                 <p className="p-12 text-center text-xs font-black uppercase text-muted-foreground opacity-40">No pending invites.</p>
               ) : (
                 <div className="space-y-4">
                   {invitations.map((invite: any) => (
                     <div key={invite.id} className="flex items-center justify-between p-6 bg-secondary/5 rounded-3xl border border-border/50">
                        <div className="flex items-center gap-6">
                           <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20"><Send className="w-6 h-6 text-primary" /></div>
                           <div>
                              <p className="font-bold text-lg">{invite.name || invite.email}</p>
                              <p className="text-[10px] font-black uppercase text-muted-foreground">{invite.designation} • Expires {format(invite.expiresAt.toDate(), 'MMM dd')}</p>
                           </div>
                        </div>
                        <Badge variant="secondary" className="uppercase font-black">{invite.status}</Badge>
                     </div>
                   ))}
                 </div>
               )}
             </CardContent>
           </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isManageDialogOpen} onOpenChange={setIsManageDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
            <DialogTitle className="text-3xl font-black text-center">Edit Member Profile</DialogTitle>
          </DialogHeader>
          <div className="py-8 space-y-10 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-6">
                <Label className="text-[11px] font-black uppercase text-primary">Member Info</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60">First Name</Label>
                      <Input value={profileForm.firstName} onChange={e => setProfileForm({...profileForm, firstName: e.target.value})} className="h-11 rounded-xl" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60">Last Name</Label>
                      <Input value={profileForm.lastName} onChange={e => setProfileForm({...profileForm, lastName: e.target.value})} className="h-11 rounded-xl" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60">Job Title</Label>
                      <Input value={profileForm.designation} onChange={e => setProfileForm({...profileForm, designation: e.target.value})} className="h-11 rounded-xl" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60">Department</Label>
                      <Input value={profileForm.department} onChange={e => setProfileForm({...profileForm, department: e.target.value})} className="h-11 rounded-xl" />
                   </div>
                </div>
             </div>

             <div className="space-y-6">
                <Label className="text-[11px] font-black uppercase text-primary">Member Photo</Label>
                <div className="flex flex-col sm:flex-row items-center gap-8 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                   <div className="relative group/photo shrink-0">
                      <Avatar className="h-32 w-32 rounded-[2rem] border-4 border-background shadow-2xl">
                         <AvatarImage src={photoURL} className="object-cover" />
                         <AvatarFallback className="text-4xl font-black bg-primary/10 text-primary">{selectedUser?.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      {uploadProgress > 0 && (
                        <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20 rounded-[2rem]">
                          <Loader2 className="w-6 h-6 animate-spin text-primary" />
                          <span className="text-[8px] font-black">{Math.round(uploadProgress)}%</span>
                        </div>
                      )}
                      <button onClick={() => fileInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-3 bg-primary text-white rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all"><Camera className="w-5 h-5" /></button>
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                   </div>
                   <div className="flex-1 space-y-2 text-center sm:text-left">
                      <p className="text-sm font-black uppercase">Team Member Photo</p>
                      <p className="text-[9px] font-medium text-muted-foreground uppercase leading-relaxed">Upload a square photo. Max 2MB.</p>
                      <div className="flex justify-center sm:justify-start gap-2 pt-2">
                         <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} className="h-8 px-4 rounded-lg text-[9px] uppercase font-black">Replace</Button>
                         <Button variant="ghost" size="sm" onClick={handleRemovePhoto} className="h-8 px-4 rounded-lg text-destructive text-[9px] uppercase font-black hover:bg-destructive/5">Remove</Button>
                      </div>
                      {uploadError && <p className="text-[9px] font-bold text-destructive uppercase tracking-widest mt-2">{uploadError}</p>}
                   </div>
                </div>
             </div>

             <div className="space-y-6">
               <Label className="text-[11px] font-black uppercase text-primary">Member Bio</Label>
               <Textarea 
                placeholder="Brief professional background..." 
                value={profileForm.bio} 
                onChange={e => setProfileForm({...profileForm, bio: e.target.value})}
                className="min-h-[120px] rounded-3xl"
               />
             </div>

             <div className="space-y-6">
                <Label className="text-[11px] font-black uppercase text-primary">Roles & Access</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {ALL_APN_ROLES.map(role => (
                    <div 
                      key={role} 
                      onClick={() => setUserRoles(prev => prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role])}
                      className={cn(
                        "p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3",
                        userRoles.includes(role) ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent hover:border-border/50"
                      )}
                    >
                      <Checkbox checked={userRoles.includes(role)} />
                      <span className="text-[9px] font-black uppercase tracking-widest">{role.replace('_', ' ')}</span>
                    </div>
                  ))}
                </div>
             </div>
          </div>
          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsManageDialogOpen(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={handleUpdateUserRegistry} disabled={isProcessing !== null || uploadProgress > 0} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest">
              {isProcessing === selectedUser?.id ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <DialogTitle className="text-3xl font-black text-center">Invite Team Member</DialogTitle>
             <DialogDescription className="text-center font-medium">Send an email invitation to a new person.</DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Email Address</Label>
                <Input placeholder="member@company.com" value={newInvite.email} onChange={e => setNewInvite({...newInvite, email: e.target.value})} className="h-12 rounded-xl" />
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Name</Label>
                <Input placeholder="Full Name" value={newInvite.name} onChange={e => setNewInvite({...newInvite, name: e.target.value})} className="h-12 rounded-xl" />
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Job Title</Label>
                <Input placeholder="e.g. Developer" value={newInvite.designation} onChange={e => setNewInvite({...newInvite, designation: e.target.value})} className="h-12 rounded-xl" />
             </div>
          </div>
          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsInviteDialogOpen(false)} className="rounded-xl h-12">Cancel</Button>
             <Button onClick={handleSendInvite} disabled={isProcessing === 'invite' || !newInvite.email} className="px-12 shadow-2xl h-12 rounded-xl font-black uppercase text-xs">
                {isProcessing === 'invite' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                Send Invitation
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
