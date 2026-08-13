'use client';

import React from 'react';
import { BookingWizard } from '@/components/booking/booking-wizard';
import { Card } from '@/components/ui/card';

/**
 * APN Standalone Booking Node
 * Reuses the central BookingWizard within a page shell.
 */
export default function BookingPage() {
  return (
    <div className="min-h-screen bg-background p-4 md:p-12 lg:p-24 liquid-mesh">
      <Card className="max-w-4xl mx-auto border-none glass-card shadow-2xl overflow-hidden p-8 md:p-16">
        <BookingWizard />
      </Card>
      
      <p className="text-center text-[8px] md:text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60 px-4 mt-12">
        APN-KERNEL-INIT • SECURE REGISTRY NODE • END-TO-END ENCRYPTED
      </p>
    </div>
  );
}
