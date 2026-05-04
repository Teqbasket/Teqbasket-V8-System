"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { Github, Twitter, Linkedin, Mail, MapPin, Phone, ArrowRight } from "lucide-react";
import { CanvasServiceIcon } from "../home/canvas-icons";
import { AnimatedLogo } from "./animated-logo";

const DEFAULT_FOOTER = {
  companyName: "TEQBASKET SOLUTIONS",
  companyDescription: "Elevating businesses through innovative technology, custom development, and strategic cloud solutions.",
  address: "123 Tech Avenue, Silicon Valley, CA",
  phone: "+1 (555) 000-1234",
  email: "hello@teqbasket.com",
  copyright: "Teqbasket Solutions. All rights reserved.",
  twitter: "https://twitter.com/teqbasket",
  linkedin: "https://linkedin.com/company/teqbasket",
  github: "https://github.com/teqbasket",
  links: [
    { label: "Services Catalog", url: "/services" },
    { label: "Project Portfolio", url: "/portfolio" },
    { label: "Marketplace", url: "/marketplace" },
    { label: "Pricing", url: "/pricing" },
    { label: "TEQ Assistant", url: "/ai-assistant" }
  ]
};

export function Footer() {
  const [mounted, setMounted] = useState(false);
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "footer") : null, [db]);
  const { data: remoteData } = useDoc(settingsRef);

  const [content, setContent] = useState(DEFAULT_FOOTER);

  useEffect(() => {
    setMounted(true);
    if (remoteData) {
      setContent(prev => ({ ...prev, ...remoteData }));
    }
  }, [remoteData]);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !mounted) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    const particles: { x: number; y: number; vx: number; vy: number; radius: number }[] = [];
    const particleCount = window.innerWidth < 768 ? 20 : 45;
    
    const initParticles = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      particles.length = 0;
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          radius: Math.random() * 1.5 + 0.5
        });
      }
    };

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = "rgba(20, 102, 204, 0.03)";
      ctx.lineWidth = 1;
      const gridSize = window.innerWidth < 768 ? 40 : 60;
      const offset = (frame * 0.2) % gridSize;

      for (let x = offset; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = offset; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = "hsla(190, 100%, 50%, 0.3)";
        ctx.fill();

        const maxDist = window.innerWidth < 768 ? 100 : 160;
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.sqrt((p.x - p2.x) ** 2 + (p.y - p2.y) ** 2);
          if (dist < maxDist) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `hsla(216, 100%, 50%, ${0.1 * (1 - dist / maxDist)})`;
            ctx.stroke();
          }
        }
      });

      const scanY = (frame * 1.5) % (canvas.height + 200) - 100;
      const gradient = ctx.createLinearGradient(0, scanY - 50, 0, scanY + 50);
      gradient.addColorStop(0, "transparent");
      gradient.addColorStop(0.5, "hsla(216, 100%, 50%, 0.05)");
      gradient.addColorStop(1, "transparent");
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, scanY - 50, canvas.width, 100);

      requestAnimationFrame(draw);
    };

    initParticles();
    const anim = requestAnimationFrame(draw);
    window.addEventListener('resize', initParticles);

    return () => {
      cancelAnimationFrame(anim);
      window.removeEventListener('resize', initParticles);
    };
  }, [mounted]);

  return (
    <footer className="relative bg-[#050608] border-t border-white/5 pt-16 md:pt-24 pb-8 md:pb-12 overflow-hidden">
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full pointer-events-none opacity-60" 
      />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 md:gap-16 mb-16 md:mb-24">
          
          <div className="lg:col-span-5 flex flex-col gap-6 md:gap-10">
            <Link href="/" className="flex items-center gap-3 group w-fit">
              <div className="p-1 md:p-1.5 bg-primary/10 rounded-xl group-hover:scale-110 transition-all duration-500 shadow-xl shadow-primary/20 border border-primary/20">
                <AnimatedLogo size="md" />
              </div>
              <span className="font-headline font-bold text-xl md:text-2xl tracking-tighter uppercase">
                {content.companyName?.split(' ')[0]}<span className="text-accent">{content.companyName?.split(' ').slice(1).join('')}</span>
              </span>
            </Link>
            
            <p className="text-muted-foreground text-sm md:text-lg leading-relaxed max-w-md font-light">
              {content.companyDescription}
            </p>
            
            <div className="flex gap-4 md:gap-5">
              {[
                { icon: Twitter, url: content.twitter },
                { icon: Linkedin, url: content.linkedin },
                { icon: Github, url: content.github }
              ].map((social, i) => (
                <Link 
                  key={i} 
                  href={social.url || "#"} 
                  className="p-3 md:p-3.5 rounded-2xl border border-white/5 bg-white/5 hover:bg-primary hover:text-white transition-all duration-300 hover:-translate-y-1 shadow-lg"
                >
                  <social.icon className="w-4 h-4 md:w-5 md:h-5" />
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3 hidden sm:block">
            <h4 className="font-headline font-bold text-[10px] md:text-xs uppercase tracking-[0.3em] text-primary mb-6 md:mb-10">System Mesh</h4>
            <ul className="flex flex-col gap-4 md:gap-6">
              {mounted && content.links?.map((link: any, i: number) => (
                <li key={i}>
                  <Link 
                    href={link.url} 
                    className="group flex items-center gap-3 text-muted-foreground hover:text-white transition-all text-xs md:text-sm font-medium"
                  >
                    <span className="w-1 md:w-1.5 h-1 md:h-1.5 rounded-full bg-white/10 group-hover:bg-accent group-hover:scale-125 transition-all" />
                    {link.label}
                    <ArrowRight className="w-3 md:w-3.5 h-3 md:h-3.5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-accent" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4 bg-secondary/10 border border-white/5 p-6 md:p-10 rounded-[1.5rem] md:rounded-[2.5rem] backdrop-blur-xl shadow-2xl relative group">
             <div className="absolute top-0 right-0 p-4 md:p-6 opacity-20">
                <div className="scale-75 md:scale-100 origin-top-right">
                  <CanvasServiceIcon type="terminal" color="hsl(216, 100%, 50%)" />
                </div>
             </div>
             
             <h4 className="font-headline font-bold text-[10px] md:text-xs uppercase tracking-[0.3em] text-accent mb-6 md:mb-10">Communications</h4>
             <ul className="flex flex-col gap-6 md:gap-8">
               <li className="flex items-start gap-4 md:gap-5">
                 <div className="p-2 md:p-3 bg-accent/10 rounded-xl border border-accent/20 shrink-0">
                   <MapPin className="w-4 h-4 md:w-5 md:h-5 text-accent" />
                 </div>
                 <div className="flex flex-col">
                   <span className="text-[8px] md:text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">HQ Location</span>
                   <span className="text-xs md:text-sm font-medium leading-relaxed">{content.address}</span>
                 </div>
               </li>
               <li className="flex items-center gap-4 md:gap-5">
                 <div className="p-2 md:p-3 bg-primary/10 rounded-xl border border-primary/20 shrink-0">
                   <Phone className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                 </div>
                 <div className="flex flex-col">
                   <span className="text-[8px] md:text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">Secure Line</span>
                   <span className="text-xs md:text-sm font-medium">{content.phone}</span>
                 </div>
               </li>
               <li className="flex items-center gap-4 md:gap-5">
                 <div className="p-2 md:p-3 bg-green-500/10 rounded-xl border border-green-500/20 shrink-0">
                   <Mail className="w-4 h-4 md:w-5 md:h-5 text-green-500" />
                 </div>
                 <div className="flex flex-col">
                   <span className="text-[8px] md:text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">Neural Inbox</span>
                   <span className="text-xs md:text-sm font-medium truncate max-w-[180px] md:max-w-none">{content.email}</span>
                 </div>
               </li>
             </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8 text-[9px] md:text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60">
          <div className="flex items-center gap-3 md:gap-4 order-2 md:order-1">
            <div className="w-1.5 md:w-2 h-1.5 md:h-2 rounded-full bg-green-500 animate-pulse" />
            <p className="text-center md:text-left">© {new Date().getFullYear()} {content.copyright}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-6 md:gap-10 order-1 md:order-2">
            <Link href="/privacy" className="hover:text-accent transition-colors">Security Protocol</Link>
            <Link href="/terms" className="hover:text-accent transition-colors">Terms of Mesh</Link>
            <Link href="/cookies" className="hover:text-accent transition-colors">Cookie Kernels</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
