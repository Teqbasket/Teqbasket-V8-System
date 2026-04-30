"use client";

import { useEffect, useRef, useState } from "react";
import { useFirestore } from "@/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { Send, Zap, Loader2, ShieldCheck, Mail } from "lucide-react";

export function NewsletterSubscription() {
  const db = useFirestore();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, "subscribers"), {
        email,
        name: name || "Anonymous Node",
        status: "Active",
        joinedAt: serverTimestamp(),
      });
      toast({
        title: "Node Established",
        description: "Your identity has been propagated to our technical feed.",
      });
      setEmail("");
      setName("");
    } catch (error) {
      toast({
        title: "Propagation Failed",
        description: "The mesh rejected this identity handshake. Try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    const particles: { x: number; y: number; tx: number; ty: number; p: number; speed: number }[] = [];

    const draw = () => {
      frame++;
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Grid
      ctx.strokeStyle = "rgba(20, 102, 204, 0.03)";
      ctx.lineWidth = 1;
      const step = 40;
      for (let x = (frame * 0.1) % step; x < canvas.width; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for (let y = (frame * 0.1) % step; y < canvas.height; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }

      // Spawn "Ingestion" Particles from edges to center
      if (frame % 15 === 0 && particles.length < 50) {
        const side = Math.floor(Math.random() * 4);
        let x = 0, y = 0;
        if (side === 0) { x = Math.random() * canvas.width; y = -20; }
        else if (side === 1) { x = Math.random() * canvas.width; y = canvas.height + 20; }
        else if (side === 2) { x = -20; y = Math.random() * canvas.height; }
        else { x = canvas.width + 20; y = Math.random() * canvas.height; }

        particles.push({
          x, y, tx: cx, ty: cy, p: 0,
          speed: 0.005 + Math.random() * 0.01
        });
      }

      particles.forEach((p, idx) => {
        p.p += p.speed;
        const curX = p.x + (p.tx - p.x) * p.p;
        const curY = p.y + (p.ty - p.y) * p.p;

        ctx.beginPath();
        ctx.arc(curX, curY, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(190, 100%, 50%, ${1 - p.p})`;
        ctx.shadowBlur = 5;
        ctx.shadowColor = "#0CD1F7";
        ctx.fill();
        ctx.shadowBlur = 0;

        if (p.p >= 0.95) particles.splice(idx, 1);
      });

      requestAnimationFrame(draw);
    };

    const anim = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(anim);
  }, []);

  return (
    <section className="py-20 lg:py-40 bg-[#050608] border-t border-white/5 relative overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none opacity-40" />
      
      <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
        <div className="flex flex-col items-center gap-6 mb-12">
          <div className="p-4 bg-primary/10 rounded-2xl border border-primary/20 shadow-2xl shadow-primary/10">
            <Zap className="w-8 h-8 text-primary animate-pulse" />
          </div>
          <Badge variant="outline" className="border-accent/30 text-accent px-4 py-1.5 rounded-full bg-accent/5 tracking-[0.2em] font-bold uppercase text-[10px]">
            Technical Propagation Feed
          </Badge>
          <h2 className="text-4xl lg:text-6xl font-editorial tracking-tighter uppercase leading-none">
            Establish Your <span className="text-primary">Connection</span>
          </h2>
          <p className="text-muted-foreground text-base lg:text-xl max-w-xl font-light leading-relaxed">
            Ingest real-time updates from our V8 runtime development continuum directly to your neural inbox.
          </p>
        </div>

        <div className="bg-secondary/10 border border-white/5 backdrop-blur-3xl p-8 lg:p-12 rounded-[2rem] sm:rounded-[3rem] shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-10">
             <Mail className="w-12 h-12 text-primary" />
          </div>
          
          <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 relative z-10">
            <div className="flex-1 space-y-2 text-left">
              <Input 
                placeholder="Identity Name" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-14 bg-background/50 border-white/10 rounded-2xl focus:ring-primary focus:border-primary px-6"
                required
              />
            </div>
            <div className="flex-[2] space-y-2 text-left">
              <Input 
                type="email"
                placeholder="Neural Inbox Address" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-14 bg-background/50 border-white/10 rounded-2xl focus:ring-primary focus:border-primary px-6"
                required
              />
            </div>
            <Button 
              type="submit" 
              disabled={submitting}
              className="h-14 px-10 bg-primary hover:bg-accent text-white font-bold rounded-2xl gap-3 shadow-xl shadow-primary/20 transition-all active:scale-95"
            >
              {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              {submitting ? "Propagating..." : "Synchronize Node"}
            </Button>
          </form>

          <div className="mt-8 pt-8 border-t border-white/5 flex flex-wrap justify-center gap-8">
             <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-green-500" />
                <span className="text-[9px] font-mono font-bold text-muted-foreground uppercase tracking-widest">Zero-Trust Verified</span>
             </div>
             <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span className="text-[9px] font-mono font-bold text-muted-foreground uppercase tracking-widest">Global Propagation active</span>
             </div>
          </div>
        </div>
        
        <p className="mt-8 text-[9px] text-muted-foreground uppercase tracking-[0.2em] font-bold opacity-50">
          *By synchronizing, you accept the Teqbasket terms of mesh and privacy handshake protocols.
        </p>
      </div>
    </section>
  );
}
