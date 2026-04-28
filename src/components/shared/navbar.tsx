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
    { label: "AI Assistant", url: "/ai-assistant" }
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

  // Technical Header Canvas Animation: "Neural Propagation"
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !content.enableCanvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    const signals: { x: number; y: number; speed: number; length: number; opacity: number }[] = [];
    const nodes: { x: number; y: number; pulse: number }[] = [];
    
    const init = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      signals.length = 0;
      nodes.length = 0;
      
      // Create high-speed data signals
      for (let i = 0; i < 20; i++) {
        signals.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          speed: 2 + Math.random() * 5,
          length: 20 + Math.random() * 60,
          opacity: 0.1 + Math.random() * 0.4
        });
      }

      // Create fixed neural nodes that pulse
      for (let i = 0; i < 10; i++) {
        nodes.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          pulse: Math.random() * Math.PI * 2
        });
      }
    };

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // 1. Digital Grid Scanline (only when scrolled)
      if (scrolled) {
        const scanY = (frame * 1.5) % (canvas.height + 100) - 50;
        const scanGrad = ctx.createLinearGradient(0, scanY, 0, scanY + 20);
        scanGrad.addColorStop(0, "transparent");
        scanGrad.addColorStop(0.5, "rgba(20, 102, 204, 0.08)");
        scanGrad.addColorStop(1, "transparent");
        ctx.fillStyle = scanGrad;
        ctx.fillRect(0, scanY, canvas.width, 20);
      }

      // 2. High-Speed Data Signals
      signals.forEach(s => {
        s.x += s.speed;
        if (s.x > canvas.width + 100) {
          s.x = -100;
          s.y = Math.random() * canvas.height;
        }

        const grad = ctx.createLinearGradient(s.x, s.y, s.x + s.length, s.y);
        grad.addColorStop(0, "transparent");
        grad.addColorStop(1, `rgba(12, 209, 247, ${s.opacity})`);
        
        ctx.beginPath();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x + s.length, s.y);
        ctx.stroke();
      });

      // 3. Pulsing Neural Nodes
      nodes.forEach(n => {
        n.pulse += 0.02;
        const opacity = (Math.sin(n.pulse) + 1) / 2 * 0.2;
        
        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(20, 102, 204, ${opacity})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#1466CC";
        ctx.fill();
        ctx.shadowBlur = 0;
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
  }, [content.enableCanvas, scrolled]);

  const handleLogout = async () => {
    if (auth) await signOut(auth);
  };

  const handleSignIn = async () => {
    if (auth) {
      const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    }
  };

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-6 lg:px-12",
        scrolled ? "py-4 bg-background/90 backdrop-blur-xl border-b border-white/5 shadow-2xl" : "py-8 bg-transparent"
      )}
    >
      {content.enableCanvas && (
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none opacity-60" />
      )}
      
      <div className="max-w-7xl mx-auto flex items-center justify-between relative z-10">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="p-2.5 bg-primary rounded-xl group-hover:bg-accent transition-all duration-300 group-hover:scale-110 shadow-lg shadow-primary/20">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <span className="font-headline font-bold text-2xl tracking-tighter uppercase">
            {content.logoTitle}<span className="text-accent">{content.logoAccent}</span>
          </span>
        </Link>

        {/* Desktop Nav Matrix */}
        <div className="hidden md:flex items-center gap-10">
          {content.links.map((item: any) => (
            <Link
              key={item.label}
              href={item.url}
              className="text-xs lg:text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground hover:text-accent transition-colors relative group"
            >
              {item.label}
              <span className="absolute -bottom-1 left-0 w-0 h-px bg-accent transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
          <div className="h-6 w-px bg-white/10 mx-2" />
          
          {userLoading ? (
            <div className="w-10 h-10 rounded-full bg-secondary animate-pulse" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-11 w-11 rounded-full p-0 border border-primary/20 hover:border-primary/50 transition-colors">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user.photoURL || ''} alt={user.displayName || ''} />
                    <AvatarFallback>{user.displayName?.charAt(0)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64 mt-2 bg-background/95 backdrop-blur-xl border-white/10" align="end" forceMount>
                <DropdownMenuLabel className="font-normal p-4">
                  <div className="flex flex-col space-y-2">
                    <p className="text-sm font-bold leading-none">{user.displayName}</p>
                    <p className="text-xs leading-none text-muted-foreground font-mono">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/5" />
                <DropdownMenuItem asChild className="p-3 cursor-pointer focus:bg-primary/10">
                  <Link href="/portal" className="flex items-center gap-3">
                    <LayoutDashboard className="w-4 h-4 text-primary" /> 
                    <span className="font-medium">Client Portal</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="p-3 cursor-pointer focus:bg-primary/10">
                  <Link href="/admin" className="flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4 text-accent" /> 
                    <span className="font-medium">Admin Panel</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-white/5" />
                <DropdownMenuItem onClick={handleLogout} className="p-3 text-destructive cursor-pointer focus:bg-destructive/10">
                  <LogOut className="w-4 h-4 mr-3" /> 
                  <span className="font-medium">Terminate Session</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button onClick={handleSignIn} variant="default" className="bg-primary hover:bg-accent text-white font-bold rounded-full px-8 h-12 shadow-xl shadow-primary/20 transition-all active:scale-95">
              {content.ctaLabel}
            </Button>
          )}
        </div>

        {/* Mobile Terminal Trigger */}
        <button className="md:hidden p-2 text-foreground" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
        </button>
      </div>

      {/* Mobile Terminal Overlay */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 bg-background/95 backdrop-blur-2xl border-b border-white/5 p-8 flex flex-col gap-6 md:hidden animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-2 text-primary mb-2">
            <Terminal className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-[0.3em]">System Navigation</span>
          </div>
          {content.links.map((item: any) => (
            <Link
              key={item.label}
              href={item.url}
              className="text-xl font-headline font-bold py-3 border-b border-white/5 hover:text-accent transition-colors"
              onClick={() => setIsOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <div className="flex flex-col gap-4 pt-6">
            {user ? (
              <>
                <Link href="/portal" onClick={() => setIsOpen(false)}>
                  <Button variant="outline" className="w-full h-14 justify-start gap-3 rounded-xl">
                    <LayoutDashboard className="w-5 h-5 text-primary" /> Client Portal
                  </Button>
                </Link>
                <Button onClick={handleLogout} variant="destructive" className="w-full h-14 justify-start gap-3 rounded-xl">
                  <LogOut className="w-5 h-5" /> Sign Out
                </Button>
              </>
            ) : (
              <Button onClick={handleSignIn} className="w-full h-14 bg-primary rounded-xl text-lg font-bold shadow-lg shadow-primary/20">
                {content.ctaLabel}
              </Button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
