'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Bell, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  Info, 
  Zap, 
  TriangleAlert,
  ArrowRight,
  ChevronRight,
  ExternalLink,
  Layers,
  Inbox
} from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { markNotificationAsRead, markAllNotificationsRead, purgeNotification } from '@/app/actions/notification-ops';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';

/**
 * APN High-Fidelity Notification Bell
 * Orchestrates the real-time unread alert mesh.
 */

interface NotificationBellProps {
  notifications: any[];
  uid: string;
}

export function NotificationBell({ notifications, uid }: NotificationBellProps) {
  const router = useRouter();
  const unreadCount = notifications.length;

  const handleAction = async (e: React.MouseEvent, node: any) => {
    e.preventDefault();
    e.stopPropagation();
    
    await markNotificationAsRead(node.id);
    if (node.secure_link) {
      router.push(node.secure_link);
    }
  };

  const handleClearAll = async () => {
    await markAllNotificationsRead(uid);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-11 w-11 rounded-2xl border border-border/50 transition-all hover:bg-primary/5 hover:text-primary">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-2.5 right-2.5 h-2.5 w-2.5 bg-destructive rounded-full border-2 border-background animate-pulse shadow-lg" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[380px] glass-card rounded-[2rem] p-0 overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.4)]">
        <header className="p-6 bg-secondary/5 border-b border-border/30 flex items-center justify-between">
           <div className="flex items-center gap-3">
              <h3 className="text-sm font-black uppercase tracking-widest">Alerts Hub</h3>
              <Badge variant="secondary" className="font-black text-[9px] px-2 h-5 rounded-full">{unreadCount}</Badge>
           </div>
           {unreadCount > 0 && (
             <button onClick={handleClearAll} className="text-[10px] font-black uppercase text-primary hover:underline transition-all">Clear All</button>
           )}
        </header>

        <ScrollArea className="h-[400px]">
           <div className="divide-y divide-border/10">
              {notifications.length === 0 ? (
                <div className="py-20 flex flex-col items-center justify-center space-y-4 opacity-40">
                   <Inbox className="w-10 h-10 text-muted-foreground" />
                   <p className="text-[10px] font-black uppercase tracking-widest">Registry Quiescent</p>
                </div>
              ) : (
                notifications.map((node) => (
                  <DropdownMenuItem 
                    key={node.id} 
                    onClick={(e) => handleAction(e, node)}
                    className="p-5 flex items-start gap-4 cursor-pointer hover:bg-primary/5 transition-all group focus:bg-primary/5"
                  >
                     <div className={cn(
                       "w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 transition-transform group-hover:scale-110 shadow-inner",
                       node.severity === 'critical' ? "bg-destructive/10 border-destructive/20 text-destructive" :
                       node.severity === 'warning' ? "bg-orange-500/10 border-orange-500/20 text-orange-600" :
                       "bg-primary/5 border-primary/20 text-primary"
                     )}>
                        {node.severity === 'critical' ? <TriangleAlert className="w-5 h-5" /> : node.severity === 'warning' ? <Zap className="w-5 h-5" /> : <Info className="w-5 h-5" />}
                     </div>
                     <div className="flex-1 space-y-1 min-w-0">
                        <div className="flex justify-between items-start gap-2">
                           <p className="font-black text-[11px] uppercase tracking-tight truncate leading-none pt-0.5">{node.title}</p>
                           <span className="text-[8px] font-bold text-muted-foreground opacity-60 whitespace-nowrap">{format(node.createdAt.toDate(), 'HH:mm')}</span>
                        </div>
                        <p className="text-[10px] font-medium text-muted-foreground leading-relaxed line-clamp-2">{node.message}</p>
                        <div className="flex items-center justify-between pt-2">
                           <span className="text-[7px] font-black uppercase tracking-widest text-primary/60">{node.type?.replace(/_/g, ' ')}</span>
                           <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-primary" />
                        </div>
                     </div>
                  </DropdownMenuItem>
                ))
              )}
           </div>
        </ScrollArea>

        <footer className="p-4 bg-secondary/5 border-t border-border/30 text-center">
           <Link href="/dashboard/reminders" className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors flex items-center justify-center gap-2">
              Open Alerts Discovery <ArrowRight className="w-3 h-3" />
           </Link>
        </footer>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
