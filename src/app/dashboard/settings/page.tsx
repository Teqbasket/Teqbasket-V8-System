'use client';

import React, { useState } from 'react';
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
  RotateCcw
} from 'lucide-react';
import Link from 'next/link';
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
  resendInvitation
} from '@/app/actions/user-management';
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

export default function SystemSettings() {
  const { hasPermission } = usePermissions();
  const { user: currentUser } = useUser();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [isManageDialogOpen, setIsManageDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  // Management State
  const [overrides, setOverrides] = useState<string[]>([]);
  const [userRoles, setUserRoles] = useState<string[]>([]);

  // Invitation Form State
  const [newInvite, setNewInvite] = useState({
    email: '',
    name: '',
    designation: '',
    roles: ['CORE_TEAM']
  });

  const { data: team, loading } = useQueryMesh<any>('staff_members');
  const { data: invitations } = useQueryMesh<any>('invitations');

  const handleSendInvite = async () => {
    if (!currentUser) return;
    setIsProcessing('invite');
    try {
      const result = await inviteTeamMember(currentUser.uid, newInvite);
      if (result.success) {
        toast({ title: "Invitation Dispatched", description: `Access token sent to ${newInvite.email}.` });
        setIsInviteDialogOpen(false);
        setNewInvite({ email: '', name: '', designation: '', roles: ['CORE_TEAM'] });
      } else {
        toast({ variant: "destructive", title: "Dispatch Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleResendInvite = async (token: string) => {
    if (!currentUser) return;
    setIsProcessing(token);
    try {
      const result = await resendInvitation(currentUser.uid, token);
      if (result.success) {
        toast({ title: "Invitation Resent", description: "Identity handshake refreshed and dispatched." });
      } else {
        toast({ variant: "destructive", title: "Resend Failed", description: result.error });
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
        toast({ title: "Identity Approved", description: "Identity node is now active." });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleManageUser = (member: any) => {
    setSelectedUser(member);
    setOverrides(member.permissions || []);
    setUserRoles(member.roles || []);
    setIsManageDialogOpen(true);
  };

  const handleUpdateUserRegistry = async () => {
    if (!currentUser || !selectedUser) return;
    setIsProcessing(selectedUser.id);
    try {
      const p1 = updateUserPermissions(currentUser.uid, selectedUser.id, overrides);
      const p2 = updateUserRoles(currentUser.uid, selectedUser.id, userRoles);
      const [r1, r2] = await Promise.all([p1, p2]);
      
      if (r1.success && r2.success) {
        toast({ title: "Registry Synchronized", description: "Identity parameters updated." });
        setIsManageDialogOpen(false);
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
        toast({ title: "Node Restored", description: "Security lock clinically removed." });
      } else {
        await lockUserAccount(member.id, currentUser.uid, 'Administrative Intervention');
        toast({ title: "Node Isolated", description: "Identity access has been locked." });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Identity Registry
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Command node for personnel management, privilege escalation, and HR stabilization.
          </p>
        </div>
        <div className="flex gap-4">
          {hasPermission(APN_PERMISSIONS.USERS_CREATE) && (
            <Button onClick={() => setIsInviteDialogOpen(true)} className="gap-2 h-12 rounded-2xl shadow-2xl">
              <Send className="w-5 h-5" /> Dispatch Invitation
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="personnel" className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto">
          <TabsTrigger value="personnel" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all">
            Personnel Mesh
          </TabsTrigger>
          <TabsTrigger value="invitations" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all">
            Active Invites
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
                      "group flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 rounded-3xl transition-all border border-transparent hover:border-border/50",
                      member.status === 'suspended' ? "bg-secondary/10 opacity-60" : "hover:bg-secondary/20"
                    )}>
                      <div className="flex items-center gap-6">
                        <Avatar className={cn("h-14 w-14 border-2", member.lockedUntil ? "border-destructive/40" : "border-primary/10")}>
                          <AvatarImage src={member.photoURL} />
                          <AvatarFallback className="font-black">{member.name?.charAt(0) || 'U'}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-3">
                            <p className="font-bold text-lg leading-none">{member.name || member.email}</p>
                            <div className="flex flex-wrap gap-1">
                              {member.roles?.map((role: string) => (
                                <Badge key={role} variant="outline" className="text-[8px] border-primary/20 text-primary">{role}</Badge>
                              ))}
                            </div>
                            {member.status === 'pending_approval' && <Badge variant="warning" className="animate-pulse">Awaiting Approval</Badge>}
                          </div>
                          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-2">{member.designation} • {member.email}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 mt-4 sm:mt-0">
                        {member.status === 'pending_approval' && (
                          <Button 
                            variant="default" 
                            size="sm" 
                            onClick={() => handleApprove(member)}
                            disabled={isProcessing === member.id}
                            className="text-[10px] font-black uppercase tracking-widest gap-2 bg-green-500 hover:bg-green-600 rounded-xl"
                          >
                            {isProcessing === member.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserCheck2 className="w-3.5 h-3.5" />}
                            Approve Identity
                          </Button>
                        )}
                        
                        <Link href={`/dashboard/hr/${member.id}`}>
                           <Button variant="ghost" size="sm" className="text-[10px] font-black uppercase tracking-widest gap-2 border border-border/30 rounded-xl">
                              <LayoutDashboard className="w-3.5 h-3.5 text-primary" /> HR Profile
                           </Button>
                        </Link>
                        
                        <Button variant="ghost" size="sm" onClick={() => handleManageUser(member)} className="text-[10px] font-black uppercase tracking-widest gap-2 rounded-xl">
                          <Settings2 className="w-3.5 h-3.5" /> Security
                        </Button>
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 glass-card rounded-2xl p-2">
                            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest px-4 py-3">Identity Ops</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleToggleLock(member)} className="rounded-xl px-4 py-2 text-xs font-bold gap-2">
                              {member.lockedUntil ? <Unlock className="w-4 h-4 text-primary" /> : <Lock className="w-4 h-4 text-destructive" />}
                              {member.lockedUntil ? 'Release Node' : 'Isolate Node'}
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
                        {(invite.status === 'pending' || invite.status === 'delivery_failed') && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleResendInvite(invite.token)}
                            disabled={isProcessing === invite.token}
                            className="text-[10px] font-black uppercase tracking-widest gap-2 rounded-xl border border-border/50 h-9"
                          >
                            {isProcessing === invite.token ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                            Resend
                          </Button>
                        )}
                        <Badge 
                           variant={
                             invite.status === 'pending' ? 'warning' : 
                             invite.status === 'delivery_failed' ? 'destructive' : 
                             'success'
                           }
                           className="uppercase"
                         >
                           {invite.status.replace('_', ' ')}
                         </Badge>
                     </div>
                   </div>
                 ))}
                 {(!invitations || invitations.length === 0) && (
                   <div className="p-12 text-center border-2 border-dashed border-border/30 rounded-3xl">
                     <p className="text-xs font-black uppercase tracking-widest text-muted-foreground opacity-40">Registry node empty</p>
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
            <DialogTitle className="text-3xl font-black tracking-tight text-center">Invite Team Member</DialogTitle>
            <DialogDescription className="text-center font-medium">Dispatch a secure onboarding token. An HR profile will be automatically stabilized upon acceptance.</DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Full Identity Name</label>
              <Input placeholder="Command Officer" value={newInvite.name} onChange={e => setNewInvite({...newInvite, name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Corporate Email</label>
              <Input type="email" placeholder="officer@apn.com" value={newInvite.email} onChange={e => setNewInvite({...newInvite, email: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Designation</label>
              <Input placeholder="Executive Management" value={newInvite.designation} onChange={e => setNewInvite({...newInvite, designation: e.target.value})} />
            </div>
            <div className="space-y-2">
               <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Primary Role Mesh</label>
               <Select value={newInvite.roles[0]} onValueChange={v => setNewInvite({...newInvite, roles: [v]})}>
                  <SelectTrigger className="rounded-2xl h-11"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    {ALL_APN_ROLES.map(role => <SelectItem key={role} value={role}>{role.replace(/_/g, ' ')}</SelectItem>)}
                  </SelectContent>
               </Select>
            </div>
          </div>

          <DialogFooter className="pt-6 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsInviteDialogOpen(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={handleSendInvite} disabled={isProcessing === 'invite' || !newInvite.email} className="px-10 shadow-2xl">
              {isProcessing === 'invite' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : 'Dispatch Invitation'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manage User Security Dialog */}
      <Dialog open={isManageDialogOpen} onOpenChange={setIsManageDialogOpen}>
        <DialogContent className="glass-card border-none max-w-3xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
               <Shield className="w-8 h-8 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight text-center">Identity Registry Management</DialogTitle>
            <DialogDescription className="text-center font-medium">Managing parameters for {selectedUser?.name || selectedUser?.email}</DialogDescription>
          </DialogHeader>
          
          <div className="py-8 space-y-10 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             {/* Role Mesh Management */}
            <div className="space-y-4">
               <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                 <Users className="w-4 h-4" /> Global Role Mesh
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
                        {role.replace(/_/g, ' ')}
                      </label>
                   </div>
                 ))}
               </div>
            </div>

            {/* Privilege Overrides Management */}
            <div className="space-y-4 pt-10 border-t border-border/20">
              <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                <Lock className="w-4 h-4" /> Privilege Overrides
              </h4>
              <p className="text-[10px] font-medium text-muted-foreground italic mb-4">Grant specific rights beyond the role baseline.</p>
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
            <Button onClick={handleUpdateUserRegistry} disabled={isProcessing === selectedUser?.id} className="px-12 shadow-2xl">
              {isProcessing === selectedUser?.id ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
              Synchronize Identity Node
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
