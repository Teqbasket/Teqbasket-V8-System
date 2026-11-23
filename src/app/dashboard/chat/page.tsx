'use client';

import React, { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { Loader2, MessageSquare, AlertCircle, ShieldCheck } from 'lucide-react';

/**
 * APN Chat Hub - DYNAMIC LOAD ORCHESTRATOR v2.5
 * 
 * Clinical implementation of the modular chat system.
 * Using dynamic import with ssr: false to isolate chat logic from the critical bundle.
 * UPDATED: Integrated deep-link resolution for handoff mission nodes.
 */

const ChatHubMesh = dynamic(
  () => import('@/components/chat/chat-hub-mesh'),
  { 
    ssr: false,
    loading: () => (
      <div className="h-full flex flex-col items-center justify-center space-y-6 opacity-40">
        <div className="relative">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <MessageSquare className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 text-primary/40" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground animate-pulse">
          Initializing Communication Mesh...
        </p>
      </div>
    )
  }
);

class ChatErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="h-full flex flex-col items-center justify-center p-12 text-center space-y-8 animate-fade-in-up">
          <div className="w-24 h-24 bg-destructive/10 rounded-[2.5rem] flex items-center justify-center border border-destructive/20 shadow-2xl">
            <AlertCircle className="w-12 h-12 text-destructive" />
          </div>
          <div className="space-y-3">
             <h2 className="text-3xl font-black uppercase tracking-tight text-destructive">Mesh Connectivity Lost</h2>
             <p className="text-muted-foreground font-medium max-w-sm mx-auto leading-relaxed">
               The real-time communication mesh is currently undergoing maintenance or is unreachable.
             </p>
          </div>
          <button 
            onClick={() => window.location.reload()} 
            className="px-10 h-12 bg-secondary/50 hover:bg-secondary rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all"
          >
            Retry Handshake
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function ChatPortalContent() {
  const searchParams = useSearchParams();
  const roomId = searchParams.get('roomId');

  return (
    <ChatHubMesh initialRoomId={roomId} />
  );
}

export default function ChatPortalPage() {
  return (
    <div className="h-full flex flex-col">
      <ChatErrorBoundary>
        <Suspense fallback={<Loader2 className="animate-spin" />}>
           <ChatPortalContent />
        </Suspense>
      </ChatErrorBoundary>

      <div className="mt-8 pt-8 border-t border-border/10 text-center opacity-30 select-none">
         <div className="flex items-center justify-center gap-3">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <p className="text-[8px] font-black uppercase tracking-[0.5em] text-foreground">
               APN-CHAT-ISOLATION-MESH • REGISTRY STABILIZED
            </p>
         </div>
      </div>
    </div>
  );
}
