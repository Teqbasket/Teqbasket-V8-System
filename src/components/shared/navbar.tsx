"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Menu, X, LayoutDashboard, LogOut, ShieldCheck, Terminal, Zap, Activity, ChevronRight, Code, Share2 } from "lucide-react";
import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";
import { AnimatedLogo } from "./animated-logo";

const DEFAULT_HEADER = {
  logoTitle: "TEQBASKET",
  logoAccent: "SOLUTIONS",
  ctaLabel: "Access Terminal",
  enableCanvas: true,
  links: [
    { label: "Services", url: "/services" },
    { label: "Portfolio", url: "/portfolio" },
    { label: "Marketplace", url: "/marketplace" },
    { label: "API SDK", url: "/docs/api" },
    { label: "Pricing", url: "/pricing" },
    { label: "Dev Support", url: "/developer-support" },
    { label: "TEQ Assistant", url: "/ai-assistant" }
  ]
};

export function Navbar() {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isUserLoading: userLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();

  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "header") : null, [db]);
  const { data: remoteData } = useDoc(settingsRef);
  
  const [content, setContent] = useState(DEFAULT_HEADER);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (remoteData) {
      setContent(prev => ({ ...prev, ...remoteData }));
    }
  }, [remoteData]);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !content.enableCanvas || !mounted) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let frame = 0;
    let animId: number;
    const signals: { x: number; y: number; speed: number; length: number; opacity: number }[] = [];
    
    const init = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
      
      const logicW = rect.width;
      const logicH = rect.height;
      
      signals.length = 0;
      for (let i = 0; i < 8; i++) {
        signals.push({
          x: Math.random() * logicW,
          y: Math.random() * logicH,
          speed: 0.2 + Math.random() * 0.8,
          length: 15 + Math.random() * 40,
          opacity: 0.02 + Math.random() * 0.05
        });
      }
    };

    const draw = () => {
      frame++;
      if (frame % 2 !== 0) {
        animId = requestAnimationFrame(draw);
        return;
      }

      const logicW = canvas.width / (window.devicePixelRatio || 1);
      ctx.clearRect(0, 0, logicW, canvas.height);
      
      signals.forEach(s => {
        s.x += s.speed;
        if (s.x > logicW + 100) s.x = -100;
        const grad = ctx.createLinearGradient(s.x, s.y, s.x + s.length, s.y);
        grad.addColorStop(0, "transparent");
        grad.addColorStop(1, `hsla(190, 100%, 50%, ${s.opacity})`);
        ctx.beginPath();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x + s.length, s.y);
        ctx.stroke();
      });

      animId = requestAnimationFrame(draw);
    };

    init();
    animId = requestAnimationFrame(draw);
    window.addEventListener('resize', init);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', init);
    };
  }, [content.enableCanvas, mounted]);

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
      toast({ title: "Session Terminated", description: "Node disconnected." });
    }
  };

  const handleSignIn = async () => {
    if (!auth) return;
    try {
      const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
      await signInWithPopup(auth, new GoogleAuthProvider());
      toast({ title: "Neural Handshake Successful" });
    } catch (error: any) {
      toast({ title: "Handshake Failed", variant: "destructive" });
    }
  };

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-[100] transition-all duration-700 px-4 md:px-8 xl:px-12 hardware-accelerated",
        scrolled ? "py-2 md:py-4 bg-background/80 backdrop-blur-xl border-b border-white/5" : "py-4 md:py-8 lg:py-10 bg-transparent"
      )}
    >
      <canvas 
        ref={canvasRef} 
        className={cn(
          "absolute inset-0 w-full h-full pointer-events-none opacity-40 will-change-transform",
          (!mounted || !content.enableCanvas) && "invisible"
        )} 
      />
      
      <div className="max-w-7xl mx-auto flex items-center justify-between relative z-[110]">
        <Link href="/" className="shrink-0" onClick={() => setIsOpen(false)}>
          <AnimatedLogo size="sm" className="scale-90 md:scale-100 origin-left" />
        </Link>

        <div className="hidden md:flex items-center gap-6 lg:gap-10 xl:gap-12">
          <div className="flex items-center gap-4 lg:gap-8">
            {mounted && content.links.map((item: any) => (
              <Link
                key={item.label}
                href={item.url}
                className="text-[9px] lg:text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground hover:text-accent transition-colors relative group whitespace-nowrap"
              >
                {item.label}
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-accent transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </div>
          
          <div className="flex items-center gap-4">
            {userLoading ? (
              <div className="w-8 h-8 rounded-full bg-secondary animate-pulse" />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 md:h-10 md:w-10 rounded-full p-0 border border-primary/20">
                    <Avatar className="h-8 w-8 md:h-9 md:h-9">
                      <AvatarImage src={user.photoURL || ''} />
                      <AvatarFallback>{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 mt-2 bg-background/95 backdrop-blur-xl border-white/10" align="end">
                  <DropdownMenuLabel className="font-bold">{user.displayName}</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-white/5" />
                  <DropdownMenuItem asChild>
                    <Link href="/portal" className="flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4 text-primary" /> Client Portal
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/admin" className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-accent" /> Admin Panel
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-white/5" />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                    <LogOut className="w-4 h-4 mr-2" /> Terminate Session
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={handleSignIn} className="bg-primary hover:bg-accent font-bold rounded-full px-6 lg:px-8 h-10 lg:h-12 shadow-xl shadow-primary/20 text-[9px] lg:text-xs">
                {content.ctaLabel}
              </Button>
            )}
          </div>
        </div>

        <button 
          className="md:hidden p-2.5 text-foreground relative z-[150] bg-secondary/50 rounded-xl border border-white/10 transition-transform active:scale-95 pointer-events-auto" 
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle Navigation"
        >
          {isOpen ? <X className="w-5 h-5 text-primary" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {isOpen && (
        <div className="fixed inset-0 bg-[#050608]/99 z-[140] md:hidden flex flex-col pt-24 px-6 pb-12 overflow-y-auto animate-in fade-in slide-in-from-top-4 duration-500 hardware-accelerated custom-scrollbar h-dvh pointer-events-auto">
          {/* Enhanced Mobile Holographic Background */}
          <div className="absolute inset-0 pointer-events-none">
             {/* Dynamic Pulsing Grid */}
             <div className="absolute inset-0 opacity-20" style={{ 
               backgroundImage: 'linear-gradient(rgba(20,102,204,0.1) 1px,transparent 1px), linear-gradient(90deg,rgba(20,102,204,0.1) 1px,transparent 1px)', 
               backgroundSize: '30px 30px' 
             }} />
             
             {/* Radial Gradient Glow */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(20,102,204,0.1)_0%,transparent_70%)]" />
             
             {/* Mobile Scanning Laser */}
             <div className="absolute top-0 left-0 w-full h-[1px] bg-primary/40 shadow-[0_0_15px_rgba(20,102,204,0.8)] animate-scan-laser" />
          </div>

          <div className="relative z-10 flex flex-col gap-3">
            <div className="mb-4 flex items-center justify-between px-2">
              <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-[0.4em] animate-pulse">Main_Registry_Access</span>
              <div className="flex gap-1">
                 <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                 <div className="w-1 h-1 rounded-full bg-primary animate-pulse delay-75" />
                 <div className="w-1 h-1 rounded-full bg-accent animate-pulse delay-150" />
              </div>
            </div>
            
            {mounted && content.links.map((item: any, i: number) => (
              <Link
                key={item.label}
                href={item.url}
                className="text-2xl font-headline font-bold uppercase tracking-tight text-white hover:text-primary transition-all animate-in slide-in-from-left-4 duration-500 flex items-center justify-between group p-4 bg-white/5 border border-white/5 rounded-2xl backdrop-blur-sm active:bg-primary/10 active:border-primary/30"
                style={{ animationDelay: `${i * 70}ms` }}
                onClick={() => setIsOpen(false)}
              >
                <div className="flex items-center gap-4">
                  <span className="text-[9px] font-mono text-muted-foreground opacity-40 group-active:text-primary transition-colors">0{i+1}</span>
                  {item.label}
                </div>
                <ChevronRight className="w-4 h-4 opacity-40 group-active:opacity-100 group-active:translate-x-1 transition-all text-primary" />
              </Link>
            ))}
          </div>

          <div className="mt-auto relative z-10 space-y-4 pt-12">
             <div className="p-5 bg-secondary/30 border border-white/5 rounded-2xl flex items-center justify-between backdrop-blur-2xl shadow-2xl">
                <div className="flex items-center gap-3">
                   <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                   <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">Mesh_Stability: OPTIMAL</span>
                </div>
                <Activity className="w-4 h-4 text-primary" />
             </div>

            {user ? (
              <Link href="/portal" className="block" onClick={() => setIsOpen(false)}>
                <Button className="w-full h-14 bg-secondary hover:bg-secondary/80 border border-white/10 font-bold text-base rounded-2xl gap-3 shadow-xl active:scale-95 transition-transform">
                  <LayoutDashboard className="w-5 h-5" /> Access Portal
                </Button>
              </Link>
            ) : (
              <Button onClick={() => { handleSignIn(); setIsOpen(false); }} className="w-full h-14 bg-primary hover:bg-accent font-bold text-base rounded-2xl gap-3 shadow-2xl shadow-primary/20 active:scale-95 transition-transform">
                <Terminal className="w-5 h-5" /> {content.ctaLabel}
              </Button>
            )}
          </div>
        </div>
      )}

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(20, 102, 204, 0.2); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(20, 102, 204, 0.4); }
        
        @keyframes scan-laser {
          0% { top: 0; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan-laser {
          animation: scan-laser 4s linear infinite;
        }
      `}</style>
    </nav>
  );
}
