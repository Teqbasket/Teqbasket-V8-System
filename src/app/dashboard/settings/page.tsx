
'use client';

import React, { useState } from 'react';
import { 
  Users, 
  Shield, 
  Settings, 
  UserPlus, 
  Key, 
  Activity,
  ChevronRight,
  UserCheck,
  Lock,
  Unlock,
  AlertCircle,
  Loader2,
  MoreVertical,
  ShieldCheck,
  Settings2,
  UserMinus,
  Mail,
  Fingerprint,
  Send,
  UserCheck2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS, ROLE_PERMISSIONS } from '@/core/security/permissions';
import { useUser } from '@/hooks/use-user';
import { unlockUserAccount, lockUserAccount } from '@/app/actions/account-management';
import { 
  updateUserRoles, 
  createUserNode, 
  deactivateUserNode, 
  reactivateUserNode,
  updateUserPermissions,
  inviteTeamMember,
  approveStaffMember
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

export default function SystemSettings() {
  const { hasPermission, profile: currentProfile } = usePermissions();
  const { user: currentUser } = useUser();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [isManageDialogOpen, setIsManageDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  // Invitation Form State
  const [newInvite, setNewInvite] = useState({
    email: '',
    name: '',
    designation: '',
    roles: ['CORE_TEAM']
  });

  // Permission Overrides State
  const [overrides, setOverrides] = useState<string[]>([]);

  const { data: team, loading } = useQueryMesh<any>('staff_members');
  const { data: invitations, loading: loadingInvites } = useQueryMesh<any>('invitations');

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
    setIsManageDialogOpen(true);
  };

  const handleUpdateOverrides = async () => {
    if (!currentUser || !selectedUser) return;
    setIsProcessing(selectedUser.id);
    try {
      const result = await updateUserPermissions(currentUser.uid, selectedUser.id, overrides);
      if (result.success) {
        toast({ title: "Overrides Synchronized", description: "Granular access controls updated." });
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

  const handleToggleStatus = async (member: any) => {
    if (!currentUser) return;
    setIsProcessing(member.id);
    try {
      if (member.status === 'suspended') {
        await reactivateUserNode(currentUser.uid, member.id);
        toast({ title: "Node Reactivated", description: "Identity node is now online." });
      } else {
        await deactivateUserNode(currentUser.uid, member.id);
        toast({ title: "Node Deactivated", description: "Personnel access suspended." });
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
            Command node for identity propagation, privilege escalation, and security auditing.
          </p>
        </div>
        {hasPermission(APN_PERMISSIONS.USERS_CREATE) && (
          <Button onClick={() => setIsInviteDialogOpen(true)} className="gap-2 shadow-2xl">
            <Send className="w-5 h-5" /> Dispatch Invitation
          </Button>
        )}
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
                            <div className="flex gap-1">
                              {member.roles?.map((role: string) => (
                                <Badge key={role} variant="outline" className="text-[8px]">{role}</Badge>
                              ))}
                            </div>
                            {member.status === 'pending_approval' && <Badge variant="warning" className="animate-pulse">Pending Approval</Badge>}
                            {member.lockedUntil && <Badge variant="destructive">Locked</Badge>}
                            {member.status === 'suspended' && <Badge variant="secondary">Suspended</Badge>}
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
                            className="text-[10px] font-black uppercase tracking-widest gap-2 bg-green-500 hover:bg-green-600"
                          >
                            {isProcessing === member.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserCheck2 className="w-3.5 h-3.5" />}
                            Approve
                          </Button>
                        )}
                        
                        <Button variant="ghost" size="sm" onClick={() => handleManageUser(member)} className="text-[10px] font-black uppercase tracking-widest gap-2">
                          <Settings2 className="w-3.5 h-3.5" /> Manage
                        </Button>
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-5 h-5" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 glass-card rounded-2xl p-2">
                            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest px-4 py-3">Identity Ops</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleToggleLock(member)} className="rounded-xl px-4 py-2 text-xs font-bold gap-2">
                              {member.lockedUntil ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                              {member.lockedUntil ? 'Release Node' : 'Isolate Node'}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleToggleStatus(member)} className="rounded-xl px-4 py-2 text-xs font-bold gap-2 text-destructive focus:text-destructive">
                              {member.status === 'suspended' ? <UserCheck className="w-4 h-4" /> : <UserMinus className="w-4 h-4" />}
                              {member.status === 'suspended' ? 'Reactivate' : 'Suspend Node'}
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
              {loadingInvites ? (
                <div className="flex items-center justify-center p-12"><Loader2 className="w-8 h-8 text-primary animate-spin" /></div>
              ) : invitations.length === 0 ? (
                <div className="text-center p-12 text-muted-foreground font-bold uppercase tracking-widest text-xs border-2 border-dashed border-border/30 rounded-3xl">
                  No active invitations pending synchronization.
                </div>
              ) : (
                <div className="space-y-4">
                  {invitations.map((invite: any) => (
                    <div key={invite.id} className="flex items-center justify-between p-6 bg-secondary/10 rounded-3xl border border-transparent hover:border-border/50 transition-all">
                      <div className="flex items-center gap-6">
                        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                          <Mail className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <div className="flex items-center gap-3">
                            <p className="font-bold">{invite.name}</p>
                            <Badge variant={invite.status === 'pending' ? 'warning' : 'success'}>
                              {invite.status}
                            </Badge>
                          </div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-1">
                            {invite.email} • Expires {new Date(invite.expiresAt.toDate()).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" className="text-[10px] font-black uppercase tracking-widest">
                        Revoke Invite
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Invite User Dialog */}
      <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-8">
          <DialogHeader>
            <DialogTitle className="text-3xl font-black tracking-tight">Invite Team Member</DialogTitle>
            <DialogDescription className="font-medium">Dispatch a secure onboarding token to a new identity node.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-6">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Full Identity Name</label>
              <Input placeholder="Command Officer" value={newInvite.name} onChange={e => setNewInvite({...newInvite, name: e.target.value})} />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Corporate Email</label>
              <Input type="email" placeholder="officer@apn.com" value={newInvite.email} onChange={e => setNewInvite({...newInvite, email: e.target.value})} />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Designation</label>
              <Input placeholder="Executive Management" value={newInvite.designation} onChange={e => setNewInvite({...newInvite, designation: e.target.value})} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsInviteDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSendInvite} disabled={isProcessing === 'invite' || !newInvite.email}>
              {isProcessing === 'invite' ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Dispatch Invitation'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manage User Drawer/Dialog */}
      <Dialog open={isManageDialogOpen} onOpenChange={setIsManageDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-8">
          <DialogHeader>
            <DialogTitle className="text-3xl font-black tracking-tight">Identity Hardening</DialogTitle>
            <DialogDescription className="font-medium">Managing access for {selectedUser?.name || selectedUser?.email}</DialogDescription>
          </DialogHeader>
          
          <div className="py-8 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
            <div className="space-y-4">
              <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Privilege Overrides</h4>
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

          <DialogFooter className="pt-6 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsManageDialogOpen(false)}>Abort</Button>
            <Button onClick={handleUpdateOverrides} disabled={isProcessing === selectedUser?.id}>
              {isProcessing === selectedUser?.id ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Synchronize Node'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
