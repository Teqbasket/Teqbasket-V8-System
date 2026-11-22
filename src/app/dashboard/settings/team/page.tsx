'use client';

import React, { useState, useRef, useMemo, useEffect } from 'react';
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
  Phone,
  Terminal,
  ExternalLink,
  Copy,
  RefreshCcw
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
  approveStaffMember,
  updateInvitation,
  purgeInvitation
} from '@/app/actions/user-management';
import { updateHRParameters } from '@/app/actions/hr-management';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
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
import { optimizeImageToWebP } from '@/lib/image-optimization';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import type { SocialMesh } from '@/types/domain';
import { where, orderBy } from 'firebase/firestore';
import { format } from 'date-fns';

const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2MB

const SOCIAL_TYPES = [
  { id: 'linkedin', label: 'LinkedIn', icon: Linkedin },
  { id: 'github', label: 'GitHub', icon: Github },
  { id: 'facebook', label: 'Facebook', icon: Facebook },
  { id: 'instagram', label: 'Instagram', icon: Instagram },
  { id: 'whatsapp', label: 'WhatsApp', icon: Phone },
];

/**
 * Team Management Viewport - STABILIZED v2.5
 * 
 * Orchestrates clinical team discovery and invitation monitoring.
 * HARDENED: Implemented resilient real-time photo preview and async cleanup mesh.
 * RECALIBRATED: Using public BRANDING category for profile assets to ensure public reachability.
 */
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

  const [socialMesh, setSocialMesh] = useState<SocialMesh>({});

  const [inviteForm, setInviteForm] = useState({
    email: '',
    name: '',
    designation: '',
    roles: ['CORE_TEAM']
  });

  // --- REGISTRY SYNC MESH ---
  const { data: team, loading: loadingTeam, error: errorTeam } = useQueryMesh<any>('staff_members');
  const { data: hrProfiles, loading: loadingHR, error: errorHR } = useQueryMesh<any>('hr_employees');
  const { data: invitations, loading: loadingInvites, error: errorInvites } = useQueryMesh<any>(
    'invitations',
    [where('isDeleted', '==', false)]
  );

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // Logic Node: Unaccepted Invitations
  const pendingInvites = useMemo(() => {
    return invitations.filter((i: any) => i.status === 'pending');
  }, [invitations]);

  // CLINICAL CLEANUP: Revoke object URL to prevent memory leaks
  useEffect(() => {
    return () => {
      if (localPhotoPreview && localPhotoPreview.startsWith('blob:')) {
        URL.revokeObjectURL(localPhotoPreview);
      }
    };
  }, [localPhotoPreview]);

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

  const handleUpdateInvite = async () => {
    if (!currentUser || !selectedInvite) return;
    setIsProcessing('update_invite');
    try {
      const result = await updateInvitation(selectedInvite.id, {
        name: inviteForm.name,
        designation: inviteForm.designation,
        roles: inviteForm.roles
      });
      if (result.success) {
        toast({ title: "Invitation Updated" });
        setIsEditInviteDialogOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurgeInvite = async (token: string) => {
    if (!confirm('Execute clinical removal of this invitation node?')) return;
    setIsProcessing(token);
    try {
      const result = await purgeInvitation(token);
      if (result.success) {
        toast({ title: "Invitation Purged" });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleOpenEditInvite = (invite: any) => {
    setSelectedInvite(invite);
    setInviteForm({
      email: invite.email,
      name: invite.name || '',
      designation: invite.designation || '',
      roles: invite.roles || ['CORE_TEAM']
    });
    setIsEditInviteDialogOpen(true);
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
    setLocalPhotoPreview('');
    setUploadError(null);
    setProfileForm({
      firstName: hr?.firstName || '',
      lastName: hr?.lastName || '',
      designation: member.designation || '',
      department: hr?.department || 'GENERAL_OPS',
      category: member.category || 'core-team',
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
    setUploadProgress(10); 
    
    // 1. Initialize Real-time Preview Node
    if (localPhotoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(localPhotoPreview);
    }
    const previewUrl = URL.createObjectURL(file);
    setLocalPhotoPreview(previewUrl);

    try {
      // 2. Optimize Binary Node
      const optimizedBlob = await optimizeImageToWebP(file);
      const formData = new FormData();
      formData.append('file', new File([optimizedBlob], file.name, { type: 'image/webp' }));
      
      setUploadProgress(50);
      // 3. Propagate to Remote Storage (cPanel) - Use BRANDING for public visibility
      const result = await propagateMediaToRemote(formData, 'BRANDING');
      
      if (result.success && result.url) {
        setPhotoURL(result.url);
        setUploadProgress(0);
        setUploadError(null);
        toast({ title: "Photo Ready", description: "Identity visual node stabilized in remote storage." });
      } else {
        throw new Error(result.error || 'Remote propagation refused.');
      }
    } catch (err: any) {
      setUploadError(err.message);
      toast({ variant: "destructive", title: "Handshake Failed", description: err.message });
      setUploadProgress(0);
      setLocalPhotoPreview('');
    } finally {
       if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = () => {
    setPhotoURL('');
    setLocalPhotoPreview('');
    setUploadError(null);
  };

  const updateSocialLink = (type: string, url: string) => {
    setSocialMesh(prev => ({
      ...prev,
      [type]: { url, isVisible: prev[type as keyof SocialMesh]?.isVisible ?? true }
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

      const res = await updateHRParameters(selectedUser.id, hrPayload);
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

  const renderDiagnosticPanel = (error: any) => {
    if (!error || !isStaffMember) return null;
    
    const msg = error.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (error as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        
        <div className="space-y-4">
           <div className="flex justify-between items-center bg-background/50 p-4 rounded-xl border border-destructive/10">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Code</span>
              <Badge variant="destructive" className="font-mono text-[10px] uppercase">{errorCode}</Badge>
           </div>
           
           <div className="p-4 bg-background/50 rounded-xl border border-border/50">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
              <p className="text-xs font-medium text-destructive leading-relaxed font-mono whitespace-pre-wrap">{error.message}</p>
           </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && (
             <Button 
              onClick={() => window.open(indexUrl, '_blank')}
              className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2"
             >
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button 
            variant="outline" 
            onClick={() => {
              const payload = JSON.stringify({
                code: errorCode,
                message: error.message,
                timestamp: new Date().toISOString()
              }, null, 2);
              navigator.clipboard.writeText(payload);
              toast({ title: "Diagnostics Copied" });
            }}
            className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest"
           >
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  const isLoadingRegistry = !permissionsLoaded || loadingTeam || loadingHR || loadingInvites;
  const registryError = errorTeam || errorInvites;

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Team Members
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Manage your team registry and update access rights.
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
        <div className="flex items-center justify-between">
           <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 h-auto inline-flex overflow-x-auto">
             <TabsTrigger value="personnel" className="px-8 py-3 rounded-xl data-[state=active]:bg-background font-bold">
               Team List ({team.length})
             </TabsTrigger>
             <TabsTrigger value="invitations" className="px-8 py-3 rounded-xl data-[state=active]:bg-background font-bold">
               Pending Invites ({pendingInvites.length})
             </TabsTrigger>
           </TabsList>
           
           <button onClick={() => window.location.reload()} className="p-2 text-muted-foreground hover:text-primary transition-colors">
              <RefreshCcw className={cn("w-4 h-4", isLoadingRegistry && "animate-spin")} />
           </button>
        </div>

        <TabsContent value="personnel" className="animate-fade-in-up">
          {registryError ? (
             <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl space-y-4">
                <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                <div className="space-y-2">
                  <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
                  <p className="text-xs font-medium text-muted-foreground mt-2">Database communication interrupted. Verifying registry boundaries...</p>
                </div>
                {renderDiagnosticPanel(errorTeam)}
                <Button variant="outline" className="mt-10 rounded-xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive" onClick={() => window.location.reload()}>
                  <RotateCcw className="w-4 h-4" /> Retry Handshake
                </Button>
             </div>
          ) : (
            <Card className="border-none glass-card overflow-hidden">
              <CardContent className="p-8">
                {isLoadingRegistry ? (
                  <div className="flex items-center justify-center p-12"><Loader2 className="w-8 h-8 text-primary animate-spin" /></div>
                ) : team.length === 0 ? (
                  <EmptyState icon={Users} title="Registry Quiescent" description="No team members resolved in current mesh." />
                ) : (
                  <div className="space-y-2">
                    {team.map((member: any) => (
                      <div key={member.id} className={cn(
                        "group flex flex-col xl:flex-row items-start xl:items-center justify-between p-6 rounded-3xl transition-all border border-transparent hover:border-primary/50",
                        member.status === 'suspended' ? "bg-secondary/10 opacity-60" : "hover:bg-secondary/20"
                      )}>
                        <div className="flex items-center gap-6">
                          <Avatar className="h-14 w-14 border-2 rounded-xl">
                            <AvatarImage src={normalizeStorageUrl(member.photoURL)} className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                            <AvatarFallback className="font-black bg-primary/10 text-primary">{member.name?.charAt(0) || 'U'}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex items-center gap-3">
                              <p className="font-bold text-lg leading-none">{member.name || member.email}</p>
                              <div className="flex flex-wrap gap-1">
                                {member.roles?.map((role: string) => (
                                  <Badge key={role} variant="outline" className="text-[8px] uppercase">{role.replace('_', ' ')}</Badge>
                                ))}
                                <Badge variant="secondary" className="text-[8px] font-black uppercase">{member.category || 'core-team'}</Badge>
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
                              Approve Access
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => handleManageUser(member)} className="h-10 px-4 rounded-xl text-[9px] font-black uppercase bg-secondary/50">
                            Manage Identity
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="invitations" className="animate-fade-in-up">
           {errorInvites ? (
             <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl space-y-4">
                <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                <p className="text-sm font-black uppercase tracking-widest text-destructive">Invitation Mesh Failure</p>
                {renderDiagnosticPanel(errorInvites)}
             </div>
           ) : (
             <Card className="border-none glass-card overflow-hidden">
               <CardContent className="p-8">
                 {isLoadingRegistry ? (
                    <div className="flex items-center justify-center p-12"><Loader2 className="w-8 h-8 text-primary animate-spin" /></div>
                 ) : pendingInvites.length === 0 ? (
                   <div className="p-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] space-y-4 opacity-40">
                      <Mail className="w-12 h-12 mx-auto text-muted-foreground" />
                      <p className="text-xs font-black uppercase tracking-widest">No unaccepted invitations resolved.</p>
                   </div>
                 ) : (
                   <div className="space-y-4">
                     {pendingInvites.map((invite: any) => (
                       <div key={invite.id} className="flex items-center justify-between p-6 bg-secondary/5 rounded-3xl border border-border/50 group hover:border-primary/20 transition-all">
                          <div className="flex items-center gap-6">
                             <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 group-hover:scale-110 transition-transform duration-500">
                                <Send className="w-6 h-6 text-primary" />
                             </div>
                             <div>
                                <p className="font-bold text-lg">{invite.name || invite.email}</p>
                                <p className="text-[10px] font-black uppercase text-muted-foreground">
                                  {invite.designation} • Expires {invite.expiresAt ? format(invite.expiresAt.toDate(), 'MMM dd') : '---'}
                                </p>
                             </div>
                          </div>
                          <div className="flex items-center gap-2">
                             <Button variant="ghost" size="icon" onClick={() => handleOpenEditInvite(invite)} className="h-10 w-10 rounded-xl hover:bg-primary/10 text-primary">
                               <Edit3 className="w-4 h-4" />
                             </Button>
                             <Button variant="ghost" size="icon" onClick={() => handlePurgeInvite(invite.id)} className="h-10 w-10 rounded-xl hover:bg-destructive/10 text-destructive">
                               <Trash2 className="w-4 h-4" />
                             </Button>
                          </div>
                       </div>
                     ))}
                   </div>
                 )}
               </CardContent>
             </Card>
           )}
        </TabsContent>
      </Tabs>

      <Dialog open={isManageDialogOpen} onOpenChange={setIsManageDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
            <DialogTitle className="text-3xl font-black text-center">Identity Hub</DialogTitle>
          </DialogHeader>
          <div className="py-8 space-y-10 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-6">
                <Label className="text-[11px] font-black uppercase text-primary tracking-[0.2em]">Personnel Mesh</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Legal First Name</Label>
                      <Input value={profileForm.firstName} onChange={e => setProfileForm({...profileForm, firstName: e.target.value})} className="h-11 rounded-xl" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Legal Last Name</Label>
                      <Input value={profileForm.lastName} onChange={e => setProfileForm({...profileForm, lastName: e.target.value})} className="h-11 rounded-xl" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Registry Job Title</Label>
                      <Input value={profileForm.designation} onChange={e => setProfileForm({...profileForm, designation: e.target.value})} className="h-11 rounded-xl" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Department Node</Label>
                      <Input value={profileForm.department} onChange={e => setProfileForm({...profileForm, department: e.target.value})} className="h-11 rounded-xl" />
                   </div>
                   <div className="space-y-2 col-span-full">
                      <Label className="text-[9px] font-black uppercase text-primary ml-1">Registry Category (Section)</Label>
                      <Select value={profileForm.category} onValueChange={v => setProfileForm({...profileForm, category: v})}>
                         <SelectTrigger className="h-11 rounded-xl bg-background shadow-inner">
                            <SelectValue />
                         </SelectTrigger>
                         <SelectContent className="rounded-xl">
                            <SelectItem value="leadership">Founders / Leadership</SelectItem>
                            <SelectItem value="core-team">Core Team Mesh</SelectItem>
                            <SelectItem value="advisory">Advisory Node</SelectItem>
                         </SelectContent>
                      </Select>
                   </div>
                </div>
             </div>

             <div className="space-y-6">
                <Label className="text-[11px] font-black uppercase text-primary tracking-[0.2em]">Biometric Data (Photo)</Label>
                <div className="flex flex-col sm:flex-row items-center gap-8 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                   <div className="relative group/photo shrink-0">
                      <Avatar className="h-32 w-32 rounded-[2rem] border-4 border-background shadow-2xl">
                         <AvatarImage src={normalizeStorageUrl(localPhotoPreview || photoURL)} className="object-cover" />
                         <AvatarFallback className="text-4xl font-black bg-primary/10 text-primary">{selectedUser?.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      {uploadProgress > 0 && (
                        <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20 rounded-[2rem]">
                          <Loader2 className="w-4 h-4 animate-spin text-primary" />
                          <span className="text-[8px] font-black">{Math.round(uploadProgress)}%</span>
                        </div>
                      )}
                      <button onClick={() => fileInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-3 bg-primary text-white rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all"><Camera className="w-5 h-5" /></button>
                      <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                   </div>
                   <div className="flex-1 space-y-2 text-center sm:text-left">
                      <p className="text-sm font-black uppercase">Identity Node Photo</p>
                      <p className="text-[9px] font-medium text-muted-foreground uppercase leading-relaxed">Registry port visual. Optimized to WebP. Max 2MB.</p>
                      <div className="flex justify-center sm:justify-start gap-2 pt-2">
                         <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} className="h-8 px-4 rounded-lg text-[9px] uppercase font-black">Sync New Node</Button>
                         <Button variant="ghost" size="sm" onClick={handleRemovePhoto} className="h-8 px-4 rounded-lg text-destructive text-[9px] uppercase font-black hover:bg-destructive/5">Purge</Button>
                      </div>
                      {uploadError && <p className="text-[9px] font-bold text-destructive uppercase mt-1">{uploadError}</p>}
                   </div>
                </div>
             </div>

             <div className="space-y-6">
                <Label className="text-[11px] font-black uppercase text-primary tracking-[0.2em]">Access Mesh Authorization</Label>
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
          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsManageDialogOpen(false)} className="rounded-xl">Abort</Button>
            <Button onClick={handleUpdateUserRegistry} disabled={isProcessing !== null || uploadProgress > 0} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
              {isProcessing === selectedUser?.id ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Stabilize Profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isInviteDialogOpen || isEditInviteDialogOpen} onOpenChange={(o) => { if(!o) { setIsInviteDialogOpen(false); setIsEditInviteDialogOpen(false); } }}>
        <DialogContent className="glass-card border-none max-lg rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <Target className="w-8 h-8 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black text-center uppercase">{isEditInviteDialogOpen ? 'Modify Invite' : 'Invite Identity Node'}</DialogTitle>
             <DialogDescription className="text-center font-medium">Define parameters for the team invitation handshake.</DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Destination Email Node</Label>
                <Input placeholder="officer@apnwebworks.ca" value={inviteForm.email} onChange={e => setInviteForm({...inviteForm, email: e.target.value})} className="h-12 rounded-xl" disabled={isEditInviteDialogOpen} />
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Full Legal Name</Label>
                <Input placeholder="Registry Name" value={inviteForm.name} onChange={e => setInviteForm({...inviteForm, name: e.target.value})} className="h-12 rounded-xl" />
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Proposed Job Title</Label>
                <Input placeholder="e.g. Technical Discovery Architect" value={inviteForm.designation} onChange={e => setInviteForm({...inviteForm, designation: e.target.value})} className="h-12 rounded-xl" />
             </div>
          </div>
          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => { setIsInviteDialogOpen(false); setIsEditInviteDialogOpen(false); }} className="rounded-xl h-12">Abort</Button>
             <Button onClick={isEditInviteDialogOpen ? handleUpdateInvite : handleSendInvite} disabled={isProcessing !== null || !inviteForm.email} className="px-12 shadow-2xl h-12 rounded-xl font-black uppercase text-xs bg-primary text-white">
                {isProcessing?.startsWith('update') || isProcessing === 'invite' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                {isEditInviteDialogOpen ? 'Stabilize Node' : 'Dispatch Invite'}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
