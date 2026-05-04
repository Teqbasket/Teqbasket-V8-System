"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Menu, X, Cpu, LayoutDashboard, LogOut, ShieldCheck, Terminal, Zap, Activity } from "lucide-react";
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
    { label: "Pricing", url: "/pricing" },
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
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (remoteData) {
      setContent(prev => ({ ...prev, ...remoteData }));
    }
  }, [remoteData]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mobileCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !content.enableCanvas || !mounted) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    const signals: { x: number; y: number; speed: number; length: number; opacity: number }[] = [];
    
    const init = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      signals.length = 0;
      for (let i = 0; i < 20; i++) {
        signals.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          speed: 0.5 + Math.random() * 2,
          length: 30 + Math.random() * 80,
          opacity: 0.05 + Math.random() * 0.1
        });
      }
    };

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      signals.forEach(s => {
        s.x += s.speed;
        if (s.x > canvas.width + 100) s.x = -100;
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

      requestAnimationFrame(draw);
    };

    init();
    const anim = requestAnimationFrame(draw);
    window.addEventListener('resize', init);
    return () => {
      cancelAnimationFrame(anim);
      window.removeEventListener('resize', init);
    };
  }, [content.enableCanvas, mounted]);

  useEffect(() => {
    const canvas = mobileCanvasRef.current;
    if (!canvas || !isOpen) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    const packets: { x: number; y: number; vy: number; opacity: number }[] = [];

    const init = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (frame % 3 === 0) {
        packets.push({
          x: Math.random() * canvas.width,
          y: -20,
          vy: 2 + Math.random() * 5,
          opacity: 0.1 + Math.random() * 0.4
        });
      }

      ctx.lineWidth = 1;
      packets.forEach((p, i) => {
        p.y += p.vy;
        ctx.beginPath();
        ctx.strokeStyle = `hsla(216, 100%, 50%, ${p.opacity})`;
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x, p.y + 15);
        ctx.stroke();

        if (p.y > canvas.height) packets.splice(i, 1);
      });

      requestAnimationFrame(draw);
    };

    init();
    const anim = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(anim);
  }, [isOpen]);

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
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-4 md:px-6 lg:px-8 xl:px-12",
        scrolled ? "py-3 md:py-4 bg-background/90 backdrop-blur-xl border-b border-white/5" : "py-5 md:py-6 lg:py-8 bg-transparent"
      )}
    >
      <canvas 
        ref={canvasRef} 
        className={cn(
          "absolute inset-0 w-full h-full pointer-events-none opacity-40",
          (!mounted || !content.enableCanvas) && "invisible"
        )} 
      />
      
      <div className="max-w-7xl mx-auto flex items-center justify-between relative z-10">
        <Link href="/" className="flex items-center gap-2 md:gap-3 group shrink-0">
          <div className="p-1 md:p-1.5 bg-primary/10 rounded-xl group-hover:scale-110 transition-transform shadow-lg shadow-primary/10 border border-primary/20">
            <AnimatedLogo size="sm" />
          </div>
          <span className="font-headline font-bold text-base md:text-xl lg:text-2xl tracking-tighter uppercase whitespace-nowrap">
            {content.logoTitle}<span className="text-accent">{content.logoAccent}</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-3 lg:gap-6 xl:gap-10 2xl:gap-12">
          <div className="flex items-center gap-3 lg:gap-6 xl:gap-8 mr-2 lg:mr-4">
            {mounted && content.links.map((item: any) => (
              <Link
                key={item.label}
                href={item.url}
                className="text-[8px] lg:text-[10px] xl:text-[11px] 2xl:text-xs font-bold uppercase tracking-[0.1em] lg:tracking-[0.15em] xl:tracking-[0.2em] text-muted-foreground hover:text-accent transition-colors relative group whitespace-nowrap"
              >
                {item.label}
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-accent transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </div>
          
          <div className="flex items-center gap-3 xl:gap-5">
            {userLoading ? (
              <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-secondary animate-pulse" />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 md:h-10 md:w-10 rounded-full p-0 border border-primary/20">
                    <Avatar className="h-7 w-7 md:h-9 md:h-9">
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
              <Button onClick={handleSignIn} className="bg-primary hover:bg-accent font-bold rounded-full px-4 lg:px-6 xl:px-8 h-9 lg:h-11 xl:h-12 shadow-xl shadow-primary/20 text-[8px] lg:text-xs xl:text-sm">
                {content.ctaLabel}
              </Button>
            )}
          </div>
        </div>

        <button 
          className="md:hidden p-2 text-foreground relative z-50 bg-secondary/50 rounded-lg border border-white/10" 
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {isOpen && (
        <div className="fixed inset-0 bg-[#050608] z-40 md:hidden flex flex-col pt-32 px-8 pb-12 overflow-hidden animate-in fade-in duration-500">
          <canvas ref={mobileCanvasRef} className="absolute inset-0 pointer-events-none opacity-40" />
          
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
             <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(rgba(20,102,204,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(20,102,204,0.05)_1px,transparent_1px)] bg-[size:40px_40px]" />
          </div>

          <div className="relative z-10 flex flex-col gap-6">
            <div className="mb-4">
              <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-[0.4em]">Main_Registry_Access</span>
            </div>
            {content.links.map((item: any, i: number) => (
              <Link
                key={item.label}
                href={item.url}
                className="text-4xl sm:text-5xl font-editorial font-bold uppercase tracking-tight hover:text-primary transition-all animate-in slide-in-from-left-4 duration-500 flex items-center justify-between group"
                style={{ animationDelay: `${i * 100}ms` }}
                onClick={() => setIsOpen(false)}
              >
                {item.label}
                <Zap className="w-6 h-6 opacity-0 group-hover:opacity-100 text-primary transition-opacity" />
              </Link>
            ))}
          </div>

          <div className="mt-auto relative z-10 space-y-6">
             <div className="p-5 bg-secondary/20 border border-white/5 rounded-2xl flex items-center justify-between backdrop-blur-xl">
                <div className="flex items-center gap-3">
                   <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                   <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">Mesh Status: STABLE</span>
                </div>
                <Activity className="w-4 h-4 text-primary" />
             </div>

            {user ? (
              <Link href="/portal" className="block" onClick={() => setIsOpen(false)}>
                <Button className="w-full h-16 bg-secondary hover:bg-secondary/80 border border-white/10 font-bold text-xl rounded-2xl gap-3 shadow-xl">
                  <LayoutDashboard className="w-6 h-6" /> Access Portal
                </Button>
              </Link>
            ) : (
              <Button onClick={() => { handleSignIn(); setIsOpen(false); }} className="w-full h-16 bg-primary hover:bg-accent font-bold text-xl rounded-2xl gap-3 shadow-2xl shadow-primary/20">
                <Terminal className="w-6 h-6" /> {content.ctaLabel}
              </Button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
