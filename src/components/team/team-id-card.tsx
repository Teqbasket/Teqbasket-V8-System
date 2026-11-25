'use client';

import React from 'react';
import Image from 'next/image';
import { 
  Cpu, 
  ShieldCheck, 
  Globe, 
  QrCode, 
  User, 
  BadgeCheck,
  Building2,
  Zap,
  Calendar,
  Award,
  Medal,
  Crown
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { normalizeStorageUrl } from '@/lib/media-utils';
import type { HREmployeeProfile } from '@/types/domain';
import { usePresence } from '@/hooks/use-presence';

/**
 * APN Professional Team ID Card
 * 
 * High-fidelity identity node for corporate propagation.
 * Designed with a vertical 'Security Mesh' aesthetic.
 * Synchronized with live neural presence telemetry.
 */

interface TeamIdCardProps {
  profile: HREmployeeProfile;
  overallRank?: number;
  departmentRank?: number;
  className?: string;
}

export function TeamIdCard({ profile, overallRank, departmentRank, className }: TeamIdCardProps) {
  const { isOnline } = usePresence(profile.id);

  const joinDate = profile.startDate 
    ? format(profile.startDate.toDate(), 'MMM yyyy') 
    : 'INITIALIZING';

  const isTopRanked = overallRank && overallRank <= 10;

  return (
    <div className={cn(
      "relative w-[340px] h-[540px] rounded-[3rem] overflow-hidden shadow-2xl print-node",
      "bg-slate-950 text-white flex flex-col items-center p-8 border-4 border-slate-800",
      "before:absolute before:inset-0 before:bg-gradient-to-tr before:from-primary/20 before:via-transparent before:to-primary/10",
      className
    )}>
      {/* 🛡️ BACKGROUND SECURITY MESH */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
        backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
        backgroundSize: '24px 24px'
      }} />

      {/* 🚀 BRAND HEADER */}
      <div className="w-full flex justify-between items-center mb-8 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center">
            <Cpu className="text-white w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-xs tracking-tighter leading-none">APN</span>
            <span className="text-[7px] font-black text-primary uppercase tracking-widest">OS V8.0</span>
          </div>
        </div>
        {isTopRanked ? (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-accent/20 rounded-full border border-accent/30">
            <Crown className="w-3.5 h-3.5 text-accent" />
            <span className="text-[8px] font-black text-accent uppercase tracking-widest">Elite #{overallRank}</span>
          </div>
        ) : (
          <BadgeCheck className="w-6 h-6 text-primary" />
        )}
      </div>

      {/* 👤 IDENTITY PHOTO NODE */}
      <div className="relative mb-8 group">
        <div className="absolute -inset-4 bg-primary/20 blur-2xl rounded-full opacity-50 group-hover:opacity-100 transition-opacity" />
        <Avatar className="h-44 w-44 border-4 border-slate-800 rounded-[3rem] relative z-10 shadow-2xl">
          <AvatarImage src={normalizeStorageUrl(profile.photoURL)} className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
          <AvatarFallback className="bg-slate-900 text-primary text-4xl font-black">
            {profile.name?.charAt(0)}
          </AvatarFallback>
        </Avatar>
        <div className="absolute -bottom-2 right-2 p-2 bg-primary rounded-xl shadow-xl z-20 border-2 border-slate-950">
           <Zap className={cn("w-3 h-3 text-white fill-white", isOnline && "animate-pulse")} />
        </div>
      </div>

      {/* 📝 NARRATIVE CORE */}
      <div className="w-full text-center space-y-2 mb-10 relative z-10">
        <h3 className="text-2xl font-black tracking-tight leading-none uppercase">{profile.name}</h3>
        <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">{profile.role}</p>
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 rounded-full border border-white/10 mt-2">
           <PresenceIndicator isOnline={isOnline} />
        </div>
      </div>

      {/* 📊 TELEMETRY GRID */}
      <div className="w-full grid grid-cols-2 gap-x-6 gap-y-5 relative z-10 mb-8 px-2">
         <div className="space-y-1">
            <p className="text-[7px] font-black uppercase text-muted-foreground tracking-widest">Department</p>
            <div className="flex items-center gap-2 text-[10px] font-bold">
               <Building2 className="w-3 h-3 text-primary" /> {profile.department}
            </div>
         </div>
         <div className="space-y-1 text-right">
            <p className="text-[7px] font-black uppercase text-muted-foreground tracking-widest">Mesh Rank</p>
            <div className="flex items-center justify-end gap-2 text-[10px] font-black text-accent">
               <Award className="w-3 h-3" /> #{overallRank || '--'}
            </div>
         </div>
         <div className="space-y-1">
            <p className="text-[7px] font-black uppercase text-muted-foreground tracking-widest">Current Rank</p>
            <p className="text-[10px] font-bold uppercase">{profile.rank || 'OFFICER'}</p>
         </div>
         <div className="space-y-1 text-right">
            <p className="text-[7px] font-black uppercase text-muted-foreground tracking-widest">Dept Rank</p>
            <div className="flex items-center justify-end gap-2 text-[10px] font-bold">
               <Medal className="w-3 h-3 text-primary/60" /> #{departmentRank || '--'}
            </div>
         </div>
      </div>

      {/* 🔐 FORENSIC FOOTER */}
      <div className="w-full mt-auto flex items-end justify-between relative z-10">
         <div className="space-y-1">
            <p className="text-[8px] font-black uppercase tracking-0.2em opacity-40">System-Auth-Node</p>
            <p className="text-[6px] font-mono opacity-20 uppercase tracking-tighter">
              {profile.id.substring(0, 18).toUpperCase()}
            </p>
         </div>
         <div className="p-3 bg-white rounded-xl shadow-xl">
            <QrCode className="w-8 h-8 text-black" />
         </div>
      </div>

      {/* HOLOGRAPHIC OVERLAY */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-white/5 to-transparent mix-blend-overlay" />
    </div>
  );
}

function PresenceIndicator({ isOnline }: { isOnline: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className={cn("w-1.5 h-1.5 rounded-full", isOnline ? "bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)]" : "bg-muted-foreground opacity-40")} />
      <span className="text-[8px] font-black uppercase tracking-widest opacity-80">
        {isOnline ? 'ONLINE' : 'OFFLINE'}
      </span>
    </div>
  );
}
