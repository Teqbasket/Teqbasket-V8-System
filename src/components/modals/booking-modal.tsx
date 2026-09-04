'use client';

import React from 'react';
import { 
  Dialog, 
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { BookingWizard } from '@/components/booking/booking-wizard';
import { cn } from '@/lib/utils';

/**
 * APN Premium Booking Modal
 * Orchestrates the intake wizard within a Liquid Glass boundary.
 */

interface BookingModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  packageId?: string;
}

export function BookingModal({ isOpen, onOpenChange, packageId }: BookingModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-10 md:p-16 h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>Project Initiation</DialogTitle>
          <DialogDescription>
            Initialize your technical discovery mission with the APN Business OS.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-4">
          <BookingWizard 
            initialPackageId={packageId} 
            isModal={true} 
            onClose={() => onOpenChange(false)} 
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
