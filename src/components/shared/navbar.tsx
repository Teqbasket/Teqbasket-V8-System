"use client";

import Link from "next/link";
import { useState, useEffect, useRef, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Menu, X, Cpu, LayoutDashboard, LogOut, ShieldCheck, Terminal } from "lucide-react";
import { useUser, useAuth, useFirestore, useDoc } from "@/firebase";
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

const DEFAULT_HEADER = {
  logoTitle: "TEQBASKET",
  logoAccent: "SOLUTIONS",
  ctaLabel: "Access Terminal",
  enableCanvas: true,
  links: [
    { label: "Services", url: "/services" },
    { label: "Portfolio", url: "/portfolio" },
    { label: "Pricing", url: "/pricing" },
    { label: "Marketplace", url: "/marketplace" },
    { label: "TEQ Assistant", url: "/ai-assistant" }
  ]
};

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, loading: userLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();

  const settingsRef = useMemo(() => db ? doc(db, "settings", "header") : null, [db]);
  const { data: remoteData } = useDoc(settingsRef);
  const content = remoteData || DEFAULT_HEADER;

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !content.enableCanvas) return;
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
          speed: 1 + Math.random() * 3,
          length: 30 + Math.random() * 80,
          opacity: 0.05 + Math.random() * 0.15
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
  }, [content.enableCanvas]);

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
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-4 md:px-8 lg:px-12",
        scrolled ? "py-4 bg-background/90 backdrop-blur-xl border-b border-white/5" : "py-8 bg-transparent"
      )}
    >
      {content.enableCanvas && (
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none opacity-40" />
      )}
      
      <div className="max-w-7xl mx-auto flex items-center justify-between relative z-10">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="p-2 bg-primary rounded-xl group-hover:scale-110 transition-transform shadow-lg shadow-primary/20">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <span className="font-headline font-bold text-xl md:text-2xl tracking-tighter uppercase">
            {content.logoTitle}<span className="text-accent">{content.logoAccent}</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8 lg:gap-12">
          {content.links.map((item: any) => (
            <Link
              key={item.label}
              href={item.url}
              className="text-[10px] lg:text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground hover:text-accent transition-colors relative group"
            >
              {item.label}
              <span className="absolute -bottom-1 left-0 w-0 h-px bg-accent transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
          
          {userLoading ? (
            <div className="w-10 h-10 rounded-full bg-secondary animate-pulse" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0 border border-primary/20">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={user.photoURL || ''} />
                    <AvatarFallback>{user.displayName?.charAt(0)}</AvatarFallback>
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
            <Button onClick={handleSignIn} className="bg-primary hover:bg-accent font-bold rounded-full px-8 h-12 shadow-xl shadow-primary/20">
              {content.ctaLabel}
            </Button>
          )}
        </div>

        <button className="md:hidden p-2 text-foreground" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {isOpen && (
        <div className="fixed inset-0 top-[80px] bg-background/98 backdrop-blur-2xl p-8 flex flex-col gap-6 md:hidden animate-in fade-in duration-300">
          {content.links.map((item: any) => (
            <Link
              key={item.label}
              href={item.url}
              className="text-3xl font-headline font-bold uppercase tracking-tight hover:text-accent transition-colors"
              onClick={() => setIsOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-auto flex flex-col gap-4">
            {user ? (
              <Link href="/portal" onClick={() => setIsOpen(false)}>
                <Button className="w-full h-14 bg-secondary font-bold text-lg rounded-xl">Access Portal</Button>
              </Link>
            ) : (
              <Button onClick={() => { handleSignIn(); setIsOpen(false); }} className="w-full h-16 bg-primary font-bold text-xl rounded-xl">
                {content.ctaLabel}
              </Button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}