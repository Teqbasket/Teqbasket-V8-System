
'use client';

import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Bell, Zap, TriangleAlert, Info, ArrowRight } from 'lucide-react';
import { markNotificationAsRead } from '@/app/actions/notification-ops';
import { Button } from '@/components/ui/button';

/**
 * APN Notification Discovery Sentinel - STABILIZED v1.2
 * 
 * Orchestrates real-time dashboard toasts for urgent incoming alerts.
 * Monitors the provided notification mesh and projects the latest critical nodes.
 */

interface NotificationToastListenerProps {
  notifications: any[];
}

export function NotificationToastListener({ notifications }: NotificationToastListenerProps) {
  const { toast } = useToast();
  const router = useRouter();
  const lastProcessedId = useRef<string | null>(null);

  useEffect(() => {
    // 1. Registry Handshake: Detect new unread alerts
    if (!notifications || notifications.length === 0) return;

    const latest = notifications[0]; // Ordered by createdAt DESC in parent query

    // 2. Logic Node: Ensure we only toast new arrivals
    if (latest.id === lastProcessedId.current) return;
    
    // 3. Priority Sentinel: Immediately project urgent/critical nodes
    if (['critical', 'warning'].includes(latest.severity)) {
       const Icon = latest.severity === 'critical' ? TriangleAlert : Zap;
       
       toast({
         variant: latest.severity === 'critical' ? 'destructive' : 'default',
         title: latest.title,
         description: latest.message,
         action: latest.secure_link ? (
           <Button 
             variant="glass" 
             size="sm" 
             className="h-8 px-3 rounded-lg text-[9px] gap-1.5"
             onClick={async () => {
               await markNotificationAsRead(latest.id);
               router.push(latest.secure_link);
             }}
           >
             Open <ArrowRight className="w-3 h-3" />
           </Button>
         ) : undefined
       });
    }

    lastProcessedId.current = latest.id;
  }, [notifications, toast, router]);

  return null;
}
