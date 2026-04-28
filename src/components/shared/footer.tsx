
"use client";

import { useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { Cpu, Github, Twitter, Linkedin, Mail, MapPin, Phone, ArrowRight } from "lucide-react";
import { CanvasServiceIcon } from "../home/canvas-icons";

const DEFAULT_FOOTER = {
  companyName: "TEQBASKET",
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
    { label: "Digital Marketplace", url: "/marketplace" },
    { label: "AI Service Finder", url: "/ai-assistant" }
  ]
};

export function Footer() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "footer") : null, [db]);
  const { data: remoteData } = useDoc(settingsRef);

  const content = remoteData || DEFAULT_FOOTER;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    const particles: { x: number; y: number; s: number; o: number }[] = [];
    
    for(let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * 2000,
        y: Math.random() * 400,
        s: Math.random() * 0.5 + 0.2,
        o: Math.random() * 0.5
      });
    }

    const draw = () => {
      frame++;
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background Grid
      ctx.strokeStyle = "rgba(255, 255, 255, 0.02)";
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Moving Particles
      particles.forEach(p => {
        p.x -= p.s;
        if (p.x < -10) p.x = canvas.width + 10;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(20, 102, 204, ${p.o})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = "hsl(216, 100%, 50%)";
        ctx.fill();
      });

      requestAnimationFrame(draw);
    };

    const anim = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(anim);
  }, []);

  return (
    <footer className="relative bg-[#050608] border-t border-white/5 pt-24 pb-12 overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none opacity-40" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-16 mb-24">
          
          {/* Brand Identity */}
          <div className="lg:col-span-5 flex flex-col gap-10">
            <Link href="/" className="flex items-center gap-3 group w-fit">
              <div className="p-2.5 bg-primary rounded-xl group-hover:scale-110 transition-all duration-500 shadow-xl shadow-primary/20">
                <Cpu className="w-7 h-7 text-white" />
              </div>
              <span className="font-headline font-bold text-2xl tracking-tighter uppercase">
                {content.companyName?.split(' ')[0]}<span className="text-accent">{content.companyName?.split(' ').slice(1).join('')}</span>
              </span>
            </Link>
            
            <p className="text-muted-foreground text-lg leading-relaxed max-w-md font-light">
              {content.companyDescription}
            </p>
            
            <div className="flex gap-5">
              {[
                { icon: Twitter, url: content.twitter },
                { icon: Linkedin, url: content.linkedin },
                { icon: Github, url: content.github }
              ].map((social, i) => (
                <Link 
                  key={i} 
                  href={social.url || "#"} 
                  className="p-3.5 rounded-2xl border border-white/5 bg-white/5 hover:bg-primary hover:text-white transition-all duration-300 hover:-translate-y-1 shadow-lg"
                >
                  <social.icon className="w-5 h-5" />
                </Link>
              ))}
            </div>
          </div>

          {/* Navigation Matrix */}
          <div className="lg:col-span-3">
            <h4 className="font-headline font-bold text-xs uppercase tracking-[0.3em] text-primary mb-10">System Mesh</h4>
            <ul className="flex flex-col gap-6">
              {content.links?.map((link: any, i: number) => (
                <li key={i}>
                  <Link 
                    href={link.url} 
                    className="group flex items-center gap-3 text-muted-foreground hover:text-white transition-all text-sm font-medium"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-white/10 group-hover:bg-accent group-hover:scale-125 transition-all" />
                    {link.label}
                    <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-accent" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Terminal */}
          <div className="lg:col-span-4 bg-secondary/10 border border-white/5 p-10 rounded-[2.5rem] backdrop-blur-xl shadow-2xl relative group">
             <div className="absolute top-0 right-0 p-6 opacity-20">
                <CanvasServiceIcon type="terminal" color="hsl(216, 100%, 50%)" />
             </div>
             
             <h4 className="font-headline font-bold text-xs uppercase tracking-[0.3em] text-accent mb-10">Communications</h4>
             <ul className="flex flex-col gap-8">
               <li className="flex items-start gap-5">
                 <div className="p-3 bg-accent/10 rounded-xl border border-accent/20">
                   <MapPin className="w-5 h-5 text-accent" />
                 </div>
                 <div className="flex flex-col">
                   <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">HQ Location</span>
                   <span className="text-sm font-medium leading-relaxed">{content.address}</span>
                 </div>
               </li>
               <li className="flex items-center gap-5">
                 <div className="p-3 bg-primary/10 rounded-xl border border-primary/20">
                   <Phone className="w-5 h-5 text-primary" />
                 </div>
                 <div className="flex flex-col">
                   <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">Secure Line</span>
                   <span className="text-sm font-medium">{content.phone}</span>
                 </div>
               </li>
               <li className="flex items-center gap-5">
                 <div className="p-3 bg-green-500/10 rounded-xl border border-green-500/20">
                   <Mail className="w-5 h-5 text-green-500" />
                 </div>
                 <div className="flex flex-col">
                   <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">Neural Inbox</span>
                   <span className="text-sm font-medium">{content.email}</span>
                 </div>
               </li>
             </ul>
          </div>
        </div>

        {/* Global Footer Sub-Mesh */}
        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60">
          <div className="flex items-center gap-4">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <p>© {new Date().getFullYear()} {content.copyright}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-10">
            <Link href="/privacy" className="hover:text-accent transition-colors">Security Protocol</Link>
            <Link href="/terms" className="hover:text-accent transition-colors">Terms of Mesh</Link>
            <Link href="/cookies" className="hover:text-accent transition-colors">Cookie Kernels</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
