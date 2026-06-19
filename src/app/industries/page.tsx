'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Globe, 
  Search, 
  Zap, 
  Loader2, 
  Terminal, 
  ArrowRight,
  Activity,
  ShieldCheck,
  Cpu,
  Network,
  DollarSign,
  Truck,
  ShoppingBag,
  GraduationCap,
  Factory,
  Building,
  Bed,
  Play,
  Scale,
  Car,
  Sprout,
  Shield,
  Radio,
  Plane,
  Umbrella,
  Gamepad2,
  Users,
  Landmark
} from "lucide-react";
import Link from "next/link";
import { useState, useMemo, useEffect, useRef } from 'react';
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, any> = {
  Activity, DollarSign, Truck, ShoppingBag, GraduationCap, Zap, Factory, Building, Bed, Play, Scale, Car, Sprout, Shield, Radio, Plane, Umbrella, Gamepad2, Users, Landmark, Globe, Network
};

const FALLBACK_INDUSTRIES = [
  { id: 'fintech-node', name: "Fintech", challenge: "High-frequency transaction kernels & 256-bit encryption mesh.", icon: "DollarSign", priority: 1, telemetry: "SYNC_STABLE", throughput: "14ms" },
  { id: 'healthtech-node', name: "Healthtech", challenge: "HIPAA-compliant data silos & neural diagnostic nodes.", icon: "Activity", priority: 2, telemetry: "SYNC_STABLE", throughput: "ZERO-TRUST" },
  { id: 'ecommerce-node', name: "E-commerce", challenge: "Elastic inventory clusters & global checkout tunnels.", icon: "ShoppingBag", priority: 3, telemetry: "SYNC_STABLE", throughput: "99.9%" },
  { id: 'logistics-node', name: "Logistics", challenge: "Autonomous fleet propagation & real-time pathfinding.", icon: "Truck", priority: 4, telemetry: "SYNC_STABLE", throughput: "AI-FLOW" },
  { id: 'edtech-node', name: "Edtech", challenge: "Scalable learning meshes & neural knowledge graphs.", icon: "GraduationCap", priority: 5, telemetry: "SYNC_STABLE", throughput: "120K-NODES" },
  { id: 'manufacturing-node', name: "Manufacturing", challenge: "Smart factory automation & predictive maintenance loops.", icon: "Factory", priority: 6, telemetry: "SYNC_STABLE", throughput: "IIoT" },
  { id: 'realestate-node', name: "Real Estate", challenge: "Tokenized property assets & smart contract registries.", icon: "Building", priority: 7, telemetry: "SYNC_STABLE", throughput: "CHAIN-SYNC" },
  { id: 'hospitality-node', name: "Hospitality", challenge: "Yield management engines & global booking isolates.", icon: "Bed", priority: 8, telemetry: "SYNC_STABLE", throughput: "API-STABLE" },
  { id: 'entertainment-node', name: "Entertainment", challenge: "High-bandwidth streaming nodes & content delivery meshes.", icon: "Play", priority: 9, telemetry: "SYNC_STABLE", throughput: "4K-FLOW" },
  { id: 'legal-node', name: "Legal", challenge: "Immutable evidence chains & automated contract audits.", icon: "Scale", priority: 10, telemetry: "SYNC_STABLE", throughput: "ENCRYPTED" },
  { id: 'automotive-node', name: "Automotive", challenge: "Connected vehicle telemetry & autonomous driving kernels.", icon: "Car", priority: 11, telemetry: "SYNC_STABLE", throughput: "EDGE-V2X" },
  { id: 'agriculture-node', name: "Agriculture", challenge: "Precision farming kernels & environmental sensor meshes.", icon: "Sprout", priority: 12, telemetry: "SYNC_STABLE", throughput: "SAT-LINK" },
  { id: 'security-node', name: "Cybersecurity", challenge: "Zero-day threat detection & automated cluster isolation.", icon: "Shield", priority: 13, telemetry: "SYNC_STABLE", throughput: "GUARD" },
  { id: 'telecom-node', name: "Telecommunications", challenge: "5G signal propagation & network slice orchestration.", icon: "Radio", priority: 14, telemetry: "SYNC_STABLE", throughput: "40GB/S" },
  { id: 'aerospace-node', name: "Aerospace", challenge: "High-altitude communication nodes & avionics telemetry.", icon: "Plane", priority: 15, telemetry: "SYNC_STABLE", throughput: "STABLE" },
  { id: 'insurance-node', name: "Insurance", challenge: "Actuarial risk kernels & automated claims propagation.", icon: "Umbrella", priority: 16, telemetry: "SYNC_STABLE", throughput: "V4-MODEL" },
  { id: 'gaming-node', name: "Gaming", challenge: "Low-latency multiplayer mesh & real-time state sync.", icon: "Gamepad2", priority: 17, telemetry: "SYNC_STABLE", throughput: "8ms" },
  { id: 'hr-node', name: "Human Resources", challenge: "Workforce analytics & neural talent acquisition nodes.", icon: "Users", priority: 18, telemetry: "SYNC_STABLE", throughput: "BIO-MESH" },
  { id: 'banking-node', name: "Banking", challenge: "Sovereign wealth registries & global clearing isolates.", icon: "Landmark", priority: 19, telemetry: "SYNC_STABLE", throughput: "MASTER" },
  { id: 'energy-node', name: "Energy", challenge: "Smart grid stabilization & renewable energy propagation.", icon: "Zap", priority: 20, telemetry: "SYNC_STABLE", throughput: "BALANCE" }
];

export default function IndustriesPage() {
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const industriesQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'industries'), orderBy('priority', 'asc'));
  }, [db]);

  const { data: remoteIndustries, isLoading } = useCollection(industriesQuery);

  const industries = useMemo(() => {
    const source = (remoteIndustries && remoteIndustries.length > 0) ? remoteIndustries : FALLBACK_INDUSTRIES;
    return source.filter(ind => 
      ind.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ind.challenge?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [remoteIndustries, searchTerm]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let animId: number;
    const dotCount = 400;
    const dots: any[] = [];
    const radius = 250;

    for (let i = 0; i < dotCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / dotCount);
      const theta = Math.sqrt(dotCount * Math.PI) * phi;
      dots.push({
        x: radius * Math.cos(theta) * Math.sin(phi),
        y: radius * Math.sin(theta) * Math.sin(phi),
        z: radius * Math.cos(phi),
        size: Math.random() * 1.5 + 0.5
      });
    }

    const init = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * (window.devicePixelRatio || 1);
      canvas.height = rect.height * (window.devicePixelRatio || 1);
      ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
    };

    const draw = () => {
      frame++;
      const w = canvas.width / (window.devicePixelRatio || 1);
      const h = canvas.height / (window.devicePixelRatio || 1);
      const cx = w / 2;
      const cy = h / 2;
      ctx.clearRect(0, 0, w, h);

      const rotX = frame * 0.001;
      const rotY = frame * 0.002;

      dots.forEach((dot) => {
        let x1 = dot.x * Math.cos(rotY) - dot.z * Math.sin(rotY);
        let z1 = dot.x * Math.sin(rotY) + dot.z * Math.cos(rotY);
        let y2 = dot.y * Math.cos(rotX) - z1 * Math.sin(rotX);
        let z2 = dot.y * Math.sin(rotX) + z1 * Math.cos(rotX);
        const perspective = 1000 / (1000 - z2);
        
        const px = cx + x1 * perspective;
        const py = cy + y2 * perspective;
        const opacity = (z2 + radius) / (2 * radius);

        ctx.beginPath();
        ctx.arc(px, py, dot.size * perspective, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(20, 102, 204, ${opacity * 0.6})`;
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    };

    init();
    draw();
    window.addEventListener('resize', init);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', init);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      
      <main className="pt-28 md:pt-40 lg:pt-36 xl:pt-48 pb-20 md:pb-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          
          <div className="relative mb-16 md:mb-24 text-center lg:text-left">
             <div className="absolute -top-24 -left-24 w-64 md:w-96 lg:w-[30rem] h-64 md:h-96 lg:h-[30rem] bg-primary/10 blur-[100px] md:blur-[150px] lg:blur-[200px] rounded-full pointer-events-none" />
             
             <div className="grid lg:grid-cols-12 gap-12 items-center relative z-10">
                <div className="lg:col-span-7">
                  <div className="flex items-center justify-center lg:justify-start gap-2 text-primary mb-6">
                    <Network className="w-5 h-5 fill-current" />
                    <span className="font-bold uppercase tracking-[0.4em] text-[8px] md:text-xs text-primary">Industry Vertical Registry v8.4</span>
                  </div>
                  <h1 className="text-4xl sm:text-6xl md:text-[6rem] lg:text-[7rem] xl:text-[8rem] font-editorial leading-[1] md:leading-[0.85] tracking-tighter uppercase mb-8 text-foreground">
                    Solving IT <br className="hidden sm:block" />
                    <span className="text-primary">Every Industry</span>
                  </h1>
                  <p className="text-sm md:text-xl lg:text-lg xl:text-2xl text-muted-foreground leading-relaxed max-w-2xl font-light mb-10">
                    We engineer specialized technical kernels and distributed V8 logic for mission-critical operations across 20+ industry verticals.
                  </p>
                  
                  <div className="relative max-w-md mx-auto lg:mx-0">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search industry nodes..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="h-14 pl-12 bg-secondary/20 border-border rounded-2xl focus:ring-primary transition-all text-sm" 
                    />
                  </div>
                </div>

                <div className="lg:col-span-5 relative aspect-square hidden lg:block">
                   <canvas ref={canvasRef} className="w-full h-full opacity-80" />
                </div>
             </div>
          </div>

          {isLoading && industries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-40 gap-6">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-muted-foreground font-mono tracking-widest uppercase text-[10px]">Synchronizing_Registry...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
              {industries.map((ind, i) => {
                const Icon = ICON_MAP[ind.icon] || Globe;
                return (
                  <div 
                    key={ind.id} 
                    className="group p-6 sm:p-8 bg-card border border-border rounded-[2rem] relative overflow-hidden hover:border-primary/40 transition-all duration-700 tech-card-glow shadow-2xl flex flex-col justify-between min-h-[220px]"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-[0.02] group-hover:opacity-10 transition-opacity">
                      <Icon className="w-20 h-20 text-primary" />
                    </div>
                    
                    <div className="relative z-10">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-background border border-border rounded-2xl group-hover:border-primary transition-colors duration-500 shadow-xl">
                          <Icon className="w-5 h-5 group-hover:text-primary transition-colors" />
                        </div>
                        <div className="flex flex-col">
                           <span className="text-[8px] font-mono text-muted-foreground uppercase tracking-widest font-bold opacity-60">node: {String(i+1).padStart(2, '0')}</span>
                           <h3 className="text-lg md:text-xl font-headline font-bold text-foreground group-hover:text-primary transition-colors tracking-tight uppercase truncate max-w-[140px]">{ind.name}</h3>
                        </div>
                      </div>

                      <p className="text-[10px] md:text-xs text-muted-foreground leading-relaxed font-light mb-6 line-clamp-3">
                        {ind.challenge}
                      </p>
                    </div>

                    <div className="pt-6 border-t border-border flex items-center justify-between relative z-10">
                       <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                          <span className="text-[8px] font-mono text-muted-foreground uppercase tracking-widest font-bold">{ind.telemetry || "SYNC_STABLE"}</span>
                       </div>
                       <button className="flex items-center gap-1 text-primary font-bold text-[9px] uppercase tracking-widest group-hover:gap-2 transition-all">
                          {ind.throughput || "ANALYZE"} <ArrowRight className="w-3 h-3" />
                       </button>
                    </div>
                    
                    <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-primary/[0.03] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                  </div>
                );
              })}
            </div>
          )}
          
          <div className="mt-20 md:mt-32 xl:mt-40 relative overflow-hidden rounded-[2rem] md:rounded-[3rem] xl:rounded-[5rem] bg-card border border-border p-8 md:p-16 xl:p-24 group text-center shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] to-transparent opacity-0 group-hover:opacity-10 transition-opacity duration-1000" />
            
            <div className="relative z-10 max-w-4xl mx-auto">
              <div className="w-16 h-16 md:w-20 xl:w-24 md:h-20 xl:h-24 bg-background border border-primary/20 rounded-2xl md:rounded-[1.5rem] xl:rounded-[2.5rem] flex items-center justify-center mb-8 md:mb-10 xl:mb-12 mx-auto group-hover:scale-110 transition-transform duration-700 shadow-2xl">
                <Cpu className="w-8 h-8 md:w-10 xl:w-12 text-primary" />
              </div>
              <h2 className="text-3xl md:text-5xl lg:text-7xl font-editorial uppercase leading-[0.9] tracking-tight mb-8 text-foreground">
                Ready to Architect <br />
                <span className="text-primary">Your Own Sector?</span>
              </h2>
              <p className="text-sm md:text-lg lg:text-xl text-muted-foreground mb-10 leading-relaxed font-light px-4 lg:px-12">
                Initialize a discovery protocol with our TEQ Assistant to explore how we can optimize your specific industry mesh.
              </p>
              <Link href="/ai-assistant">
                <Button size="lg" className="h-14 md:h-16 lg:h-20 px-8 lg:px-12 rounded-full font-bold text-xs lg:text-xl bg-primary text-white hover:bg-accent transition-all shadow-2xl uppercase tracking-[0.2em] gap-4">
                  <Zap className="w-4 h-4 lg:w-6 lg:h-6" /> Initialize Sector Audit
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
