'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import {
  Printer,
  ShieldCheck,
  Building2,
  Award,
  Medal,
  Crown,
  Calendar,
  Zap,
} from 'lucide-react';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { normalizeStorageUrl } from '@/lib/media-utils';
import type { HREmployeeProfile } from '@/types/domain';
import { usePresence } from '@/hooks/use-presence';

interface TeamIdCardProps {
  profile: HREmployeeProfile;
  overallRank?: number;
  departmentRank?: number;
  className?: string;
}

// Change this to the real path of the logo inside your public folder.
const COMPANY_LOGO_SRC = 'https://storage.sunsca.ca/public/uploads/branding/1795326774394_logo.png';

function getJoinDate(value: any): string {
  if (!value) return 'Not provided';

  try {
    const date =
      typeof value?.toDate === 'function'
        ? value.toDate()
        : value instanceof Date
          ? value
          : new Date(value);

    if (Number.isNaN(date.getTime())) return 'Not provided';

    return format(date, 'MMM yyyy');
  } catch {
    return 'Not provided';
  }
}

export function TeamIdCard({
  profile,
  overallRank,
  departmentRank,
  className,
}: TeamIdCardProps) {
  const { isOnline } = usePresence(profile.id);

  const joinDate = getJoinDate(profile.startDate);
  const isTopRanked =
    typeof overallRank === 'number' &&
    overallRank > 0 &&
    overallRank <= 10;

  const cardId = `team-id-card-${profile.id}`;

  const handlePrint = () => {
    const card = document.getElementById(cardId);
    if (!card) return;

    const printWindow = window.open('', '_blank', 'width=900,height=1000');
    if (!printWindow) return;

    const copiedStyles = Array.from(
      document.querySelectorAll('link[rel="stylesheet"], style')
    )
      .map((node) => node.outerHTML)
      .join('\n');

    printWindow.addEventListener(
      'load',
      async () => {
        try {
          await printWindow.document.fonts.ready;

          await Promise.all(
            Array.from(printWindow.document.images).map((image) =>
              image.decode().catch(() => undefined)
            )
          );
        } catch {
          // Continue to print if a font or image cannot be decoded.
        }

        printWindow.focus();
        printWindow.print();
      },
      { once: true }
    );

    printWindow.document.open();
    printWindow.document.write(`
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <base href="${window.location.origin}/" />
          <title>APN WebWorks Team ID Card</title>
          ${copiedStyles}
          <style>
            @page {
              size: A4 portrait;
              margin: 0;
            }

            * {
              box-sizing: border-box;
            }

            html,
            body {
              width: 210mm !important;
              height: 297mm !important;
              min-height: 297mm !important;
              margin: 0 !important;
              padding: 0 !important;
              overflow: hidden !important;
              background: #ffffff !important;
            }

            body {
              display: flex !important;
              align-items: center !important;
              justify-content: center !important;
            }

            .print-sheet {
              display: flex !important;
              align-items: center !important;
              justify-content: center !important;
              width: 210mm !important;
              height: 297mm !important;
              min-height: 297mm !important;
              margin: 0 !important;
              padding: 0 !important;
              overflow: hidden !important;
              break-after: avoid !important;
              page-break-after: avoid !important;
            }

            .print-sheet,
            .print-sheet * {
              visibility: visible !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            .print-sheet .team-id-card {
              position: relative !important;
              display: flex !important;
              flex: none !important;
              width: 90mm !important;
              min-width: 90mm !important;
              max-width: 90mm !important;
              height: 150mm !important;
              min-height: 150mm !important;
              max-height: 150mm !important;
              margin: 0 !important;
              padding: 6mm !important;
              overflow: hidden !important;
              transform: none !important;
              box-shadow: none !important;
              break-inside: avoid !important;
              page-break-inside: avoid !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
          </style>
        </head>
        <body>
          <main class="print-sheet">
            ${card.outerHTML}
          </main>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="team-id-card-area">
      <div className="mb-4 flex justify-end print:hidden">
        <Button
          type="button"
          onClick={handlePrint}
          className="gap-2 rounded-xl"
          aria-label="Print employee ID card on A4 paper"
        >
          <Printer className="h-4 w-4" />
          Print ID Card
        </Button>
      </div>

      <div
        id={cardId}
        className={cn(
          'team-id-card relative flex h-auto min-h-[590px] w-[340px] flex-col overflow-hidden rounded-[2rem] border border-slate-700 bg-[#07182d] p-6 text-white shadow-2xl',
          className
        )}
      >
        {/* Background pattern */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: '20px 20px',
          }}
        />
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-blue-500/10 blur-3xl" />

        {/* Company logo and card heading */}
        <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-lg shadow-cyan-400/20">
              <Image
                src={COMPANY_LOGO_SRC}
                alt="APN WebWorks logo"
                width={40}
                height={40}
                priority
                className="h-full w-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-black leading-tight tracking-wide">
                APN WEBWORKS
              </p>
              <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.22em] text-cyan-300">
                Team Identity Card
              </p>
            </div>
          </div>

          {isTopRanked ? (
            <div className="ml-2 flex shrink-0 items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-1.5">
              <Crown className="h-3.5 w-3.5 text-amber-300" />
              <span className="text-[8px] font-black uppercase tracking-wider text-amber-200">
                Elite #{overallRank}
              </span>
            </div>
          ) : (
            <ShieldCheck className="ml-2 h-6 w-6 shrink-0 text-cyan-300" />
          )}
        </div>

        {/* Employee photo */}
        <div className="relative z-10 mt-5 flex justify-center">
          <div className="relative">
            <div className="absolute -inset-2 rounded-[1.8rem] bg-gradient-to-br from-cyan-400/40 to-blue-500/10 blur-md" />

            <Avatar className="relative h-32 w-32 rounded-[1.5rem] border-2 border-cyan-300/70 bg-slate-900 shadow-xl">
              <AvatarImage
                src={normalizeStorageUrl(profile.photoURL)}
                alt={profile.name || 'Employee photo'}
                className="object-cover"
              />
              <AvatarFallback className="rounded-[1.5rem] bg-slate-800 text-3xl font-black text-cyan-300">
                {profile.name?.charAt(0)?.toUpperCase() || 'A'}
              </AvatarFallback>
            </Avatar>

            <div className="absolute -bottom-2 -right-2 flex items-center gap-1.5 rounded-full border-2 border-[#07182d] bg-slate-900 px-2.5 py-1">
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  isOnline ? 'animate-pulse bg-green-400' : 'bg-slate-500'
                )}
              />
              <span className="text-[8px] font-black uppercase tracking-wider">
                {isOnline ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
        </div>

        {/* Name and role */}
        <div className="relative z-10 mt-4 text-center">
          <h2 className="truncate text-xl font-black uppercase tracking-wide">
            {profile.name || 'Team Member'}
          </h2>
          <p className="mt-1 truncate text-[10px] font-black uppercase tracking-[0.25em] text-cyan-300">
            {profile.role || 'Team Member'}
          </p>
        </div>

        {/* Employee details */}
<div
  className="relative z-10 mt-5 grid grid-cols-2 gap-3 border border-white/10 bg-white/[0.04] p-4"
  style={{ borderRadius: '12px' }}
>
  <InfoItem
    icon={<Building2 className="h-3.5 w-3.5 text-cyan-300" />}
    label="Department"
    value={profile.department || 'Not assigned'}
  />

          <InfoItem
            icon={<Award className="h-3.5 w-3.5 text-amber-300" />}
            label="Company rank"
            value={overallRank ? `#${overallRank}` : '—'}
            align="right"
          />

          <InfoItem
            icon={<Medal className="h-3.5 w-3.5 text-cyan-300" />}
            label="Role / rank"
            value={profile.rank || 'Officer'}
          />

          <InfoItem
            icon={<Medal className="h-3.5 w-3.5 text-amber-300" />}
            label="Department rank"
            value={departmentRank ? `#${departmentRank}` : '—'}
            align="right"
          />

          <div className="col-span-2 border-t border-white/10 pt-3">
            <InfoItem
              icon={<Calendar className="h-3.5 w-3.5 text-cyan-300" />}
              label="Joined"
              value={joinDate}
            />
          </div>
        </div>

        {/* Employee ID and footer */}
        <div className="relative z-10 mt-auto flex items-end justify-between border-t border-white/10 pt-4">
          <div className="min-w-0 pr-3">
            <p className="text-[7px] font-black uppercase tracking-[0.2em] text-slate-400">
              Employee ID
            </p>
            <p className="mt-1 truncate font-mono text-[9px] font-bold tracking-wider text-white/70">
              {profile.id.substring(0, 18).toUpperCase()}
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-[7px] font-bold uppercase tracking-widest text-cyan-300/80">
              <Zap className="h-3 w-3" />
              Verified APN Team Member
            </div>
          </div>

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white p-2">
            <div className="flex h-full w-full items-center justify-center rounded-md bg-slate-100">
              <span className="text-center text-[7px] font-black leading-tight text-slate-800">
                APN
                <br />
                ID
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
  align = 'left',
}: {
  icon: ReactNode;
  label: string;
  value: string;
  align?: 'left' | 'right';
}) {
  return (
    <div className={cn('min-w-0 space-y-1', align === 'right' && 'text-right')}>
      <p className="text-[7px] font-black uppercase tracking-[0.15em] text-slate-400">
        {label}
      </p>
      <div
        className={cn(
          'flex min-w-0 items-center gap-1.5 text-[9px] font-bold',
          align === 'right' && 'justify-end'
        )}
      >
        {icon}
        <span className="truncate">{value}</span>
      </div>
    </div>
  );
}