'use client';

import React from 'react';
import { BookingWizard } from '@/components/booking/booking-wizard';
import { Card, CardContent } from '@/components/ui/card';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';

/**
 * APN Standalone Booking Node - STABILIZED v2.0
 * 
 * Clinical public entry point for project initiation missions.
 * Reuses the central BookingWizard within a high-fidelity glass card.
 */
export default function BookingPage() {
  return (
    <PublicLayoutShell>
      <div className="min-h-screen bg-background p-4 md:p-12 lg:p-24 relative overflow-hidden flex flex-col items-center">
        <div className="absolute inset-0 -z-10 liquid-mesh opacity-30" />
        
        <Card className="w-full max-w-5xl border-none glass-card shadow-2xl overflow-hidden rounded-[3rem] animate-fade-in-up">
          <CardContent className="p-8 md:p-16">
            <BookingWizard />
          </CardContent>
        </Card>
        
        <div className="mt-12 text-center space-y-4 opacity-40 select-none">
          <p className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">
            APN-KERNEL-INIT • SECURE REGISTRY NODE • END-TO-END ENCRYPTED DISCOVERY
          </p>
        </div>
      </div>
    </PublicLayoutShell>
  );
}