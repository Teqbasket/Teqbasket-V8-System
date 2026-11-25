'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, 
  Settings2, 
  X, 
  Check, 
  Info, 
  Lock, 
  BarChart3, 
  Target, 
  Layout,
  ChevronRight,
  Cookie
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';

/**
 * APN Cookie Consent Mesh - COMPLIANCE HARDENED v1.1
 * 
 * Orchestrates technical consent for tracking nodes.
 * Features: Granular categories, persistence, and GA blocking logic.
 * FIXED: Added missing Card component import.
 */

export interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  functional: boolean;
}

const STORAGE_KEY = 'apn_cookie_consent_v1';

export function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true,
    analytics: false,
    marketing: false,
    functional: false
  });

  useEffect(() => {
    // 1. Registry Handshake: Check for existing consent
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      // Small delay for cinematic entry
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    } else {
      try {
        const parsed = JSON.parse(saved);
        setPreferences(parsed);
        // Trigger external nodes (e.g. GA) if consent exists
        if (parsed.analytics) window.dispatchEvent(new Event('apn_analytics_consent'));
      } catch (e) {
        setIsVisible(true);
      }
    }
  }, []);

  // Listen for manual trigger from footer
  useEffect(() => {
    const handleTrigger = () => setIsCustomizeOpen(true);
    window.addEventListener('apn_open_cookie_settings', handleTrigger);
    return () => window.removeEventListener('apn_open_cookie_settings', handleTrigger);
  }, []);

  const saveConsent = (prefs: CookiePreferences) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    setPreferences(prefs);
    setIsVisible(false);
    setIsCustomizeOpen(false);
    
    // Dispatch technical events for script orchestration
    if (prefs.analytics) window.dispatchEvent(new Event('apn_analytics_consent'));
    
    toastConsent(prefs);
  };

  const toastConsent = (prefs: CookiePreferences) => {
    const active = Object.entries(prefs).filter(([_, v]) => v).map(([k]) => k.toUpperCase());
    console.log(`[COMPLIANCE MESH] Consent Stabilized: ${active.join(', ')}`);
  };

  const handleAcceptAll = () => {
    saveConsent({ necessary: true, analytics: true, marketing: true, functional: true });
  };

  const handleRejectOptional = () => {
    saveConsent({ necessary: true, analytics: false, marketing: false, functional: false });
  };

  return (
    <>
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-0 inset-x-0 z-[150] p-4 md:p-8 pointer-events-none"
          >
            <Card className="max-w-7xl mx-auto border-none glass-card bg-background/95 backdrop-blur-3xl shadow-[0_50px_100px_rgba(0,0,0,0.4)] rounded-[2.5rem] p-6 md:p-10 pointer-events-auto flex flex-col lg:flex-row items-center justify-between gap-8 border-t-4 border-primary">
              <div className="flex items-start gap-6 flex-1 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0 shadow-inner">
                   <Cookie className="w-7 h-7 text-primary" />
                </div>
                <div className="space-y-2">
                   <h3 className="text-xl font-black uppercase tracking-tight font-headline">Registry Transparency</h3>
                   <p className="text-sm font-medium text-muted-foreground leading-relaxed max-w-3xl">
                     We use technical nodes (cookies) to stabilize the Business OS experience, analyze traffic intensity, and orchestrate marketing missions. You can choose which non-essential protocols to enable.
                   </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                 <Button 
                  variant="ghost" 
                  onClick={() => setIsCustomizeOpen(true)}
                  className="rounded-xl font-black uppercase text-[10px] tracking-widest h-11 px-6 border border-border/50"
                 >
                   <Settings2 className="w-4 h-4 mr-2" /> Customize
                 </Button>
                 <Button 
                  variant="outline" 
                  onClick={handleRejectOptional}
                  className="rounded-xl font-black uppercase text-[10px] tracking-widest h-11 px-8 border-border/50"
                 >
                   Reject Optional
                 </Button>
                 <Button 
                  onClick={handleAcceptAll}
                  className="rounded-xl font-black uppercase text-[10px] tracking-widest h-11 px-10 shadow-2xl shadow-primary/20 bg-primary text-white"
                 >
                   Accept All Protocols
                 </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Dialog open={isCustomizeOpen} onOpenChange={setIsCustomizeOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[3rem] p-12 shadow-3xl">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <Settings2 className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight uppercase">Privacy Mesh Settings</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Orchestrate your data propagation preferences.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-4">
             {[
               { id: 'necessary', label: 'Mandatory Registry', desc: 'Required for core session stabilization and security handshakes.', icon: Lock, locked: true },
               { id: 'analytics', label: 'Traffic Telemetry', desc: 'Helps us analyze mission intensity and site performance.', icon: BarChart3, locked: false },
               { id: 'functional', label: 'Enhanced Interface', desc: 'Remembers your regional settings and visual preferences.', icon: Layout, locked: false },
               { id: 'marketing', label: 'Marketing Discovery', desc: 'Used for strategic audience targeting and campaign mesh.', icon: Target, locked: false },
             ].map((cat) => (
               <div key={cat.id} className={cn(
                 "p-6 rounded-3xl border transition-all flex items-center justify-between gap-6",
                 preferences[cat.id as keyof CookiePreferences] ? "bg-primary/5 border-primary/20" : "bg-secondary/5 border-transparent"
               )}>
                  <div className="flex items-start gap-5 min-w-0">
                     <div className={cn(
                       "w-10 h-10 rounded-xl flex items-center justify-center border shrink-0",
                       preferences[cat.id as keyof CookiePreferences] ? "bg-primary/10 border-primary/20 text-primary" : "bg-background border-border/50 text-muted-foreground opacity-40"
                     )}>
                        <cat.icon className="w-5 h-5" />
                     </div>
                     <div className="min-w-0">
                        <div className="flex items-center gap-3">
                           <p className="font-black text-sm uppercase tracking-tight">{cat.label}</p>
                           {cat.locked && <Badge variant="outline" className="text-[7px] font-black uppercase h-4 px-1.5">MANDATORY</Badge>}
                        </div>
                        <p className="text-[10px] font-medium text-muted-foreground mt-1 leading-relaxed">{cat.desc}</p>
                     </div>
                  </div>
                  <Switch 
                    disabled={cat.locked}
                    checked={preferences[cat.id as keyof CookiePreferences]} 
                    onCheckedChange={(c) => !cat.locked && setPreferences({...preferences, [cat.id]: c})} 
                  />
               </div>
             ))}
          </div>

          <DialogFooter className="pt-8 border-t border-border/20 gap-3">
             <Button variant="ghost" onClick={() => setIsCustomizeOpen(false)} className="rounded-xl h-12 px-8">Abort</Button>
             <Button 
              onClick={() => saveConsent(preferences)}
              className="flex-1 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white"
             >
                <ShieldCheck className="w-4 h-4 mr-2" />
                Stabilize Preferences
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}