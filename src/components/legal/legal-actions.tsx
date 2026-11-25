'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Settings2, 
  Mail,
  ChevronLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * APN Legal Action Mesh
 * 
 * Client Component node for handling interactive protocols 
 * within the legal discovery mesh.
 */

interface LegalActionsProps {
  slug: string;
}

export function LegalActions({ slug }: LegalActionsProps) {
  const router = useRouter();

  const handleOpenCookieSettings = () => {
    window.dispatchEvent(new Event('apn_open_cookie_settings'));
  };

  const isCookiePolicy = slug === 'cookie-policy';
  const isPrivacyPolicy = slug === 'privacy-policy';

  return (
    <div className="flex items-center gap-4">
      {isCookiePolicy && (
        <Button 
          onClick={handleOpenCookieSettings}
          variant="ghost" 
          className="h-8 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2 bg-primary/5 text-primary border border-primary/20"
        >
          <Settings2 className="w-3 h-3" /> Manage Preferences
        </Button>
      )}
      {isPrivacyPolicy && (
        <a href="mailto:privacy@apnwebworks.ca">
          <Button 
            variant="ghost" 
            className="h-8 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2 bg-accent/5 text-accent border border-accent/20"
          >
            <Mail className="w-3 h-3" /> Contact Privacy Office
          </Button>
        </a>
      )}
    </div>
  );
}

export function LegalBackButton() {
  const router = useRouter();
  return (
    <button 
      onClick={() => router.back()} 
      className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-all group w-fit"
    >
      <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
      Back
    </button>
  );
}
