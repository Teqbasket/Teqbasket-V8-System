'use client';

import { useState, useEffect, useMemo } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { 
  Zap, 
  Cpu, 
  Globe, 
  Smartphone, 
  Database, 
  CheckCircle2, 
  Loader2, 
  Layout, 
  Layers,
  Terminal
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { id: 'web', label: 'Web Engine', icon: Layout, base: 5000, color: 'text-blue-500' },
  { id: 'mobile', label: 'Mobile Kernel', icon: Smartphone, base: 8000, color: 'text-green-500' },
  { id: 'cloud', label: 'Cloud Mesh', icon: Globe, base: 6000, color: 'text-cyan-400' },
  { id: 'ai', label: 'Neural AI', icon: Cpu, base: 12000, color: 'text-primary' },
];

export default function EstimatePage() {
  const { user } = useUser();
  const db = useFirestore();
  
  const [category, setCategory] = useState('web');
  const [complexity, setComplexity] = useState(50);
  const [timeline, setTimeline] = useState(50);
  const [saving, setSaving] = useState(false);
  const [pulseColor, setPulseColor] = useState('hsl(216, 100%, 50%)');

  const calculation = useMemo(() => {
    const cat = CATEGORIES.find(c => c.id === category);
    const base = cat?.base || 0;
    const complexityMultiplier = 1 + (complexity / 100);
    const timelineMultiplier = 2 - (timeline / 100); // Faster = more expensive
    
    const min = base * complexityMultiplier * timelineMultiplier;
    const max = min * 1.4;

    return {
      min: Math.round(min / 100) * 100,
      max: Math.round(max / 100) * 100
    };
  }, [category, complexity, timeline]);

  useEffect(() => {
    const colors = ['hsl(216, 100%, 50%)', 'hsl(190, 100%, 50%)', 'hsl(142, 70%, 45%)', 'hsl(262, 80%, 50%)'];
    setPulseColor(colors[Math.floor(Math.random() * colors.length)]);
  }, [category]);

  const handleSave = () => {
    if (!db) return;
    setSaving(true);
    
    const estimatesRef = collection(db, 'estimates');
    const data = {
      customerId: user?.uid || 'anonymous',
      customerName: user?.displayName || 'Anonymous Explorer',
      category: CATEGORIES.find(c => c.id === category)?.label,
      complexity: complexity > 75 ? 'Enterprise Cluster' : complexity > 40 ? 'Production Mesh' : 'MVP Kernel',
      timeline: timeline > 75 ? 'Standard Propagation' : timeline > 40 ? 'Accelerated Flow' : 'Instant Edge Delivery',
      estimatedCost: `$${calculation.min.toLocaleString()} - $${calculation.max.toLocaleString()}`,
      status: 'Inquiry',
      createdAt: serverTimestamp()
    };

    addDoc(estimatesRef, data)
      .then(() => {
        toast({
          title: "Estimate Synthesized",
          description: "Your technical project node has been added to the registry.",
        });
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: estimatesRef.path,
          operation: 'create',
          requestResourceData: data,
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setSaving(false);
      });
  };

  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      
      <main className="pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-2 text-primary mb-4">
              <Terminal className="w-5 h-5" />
              <span className="font-bold uppercase tracking-[0.3em] text-[10px]">Financial Forecaster v4.2</span>
            </div>
            <h1 className="text-4xl lg:text-7xl font-editorial tracking-tighter uppercase mb-6 leading-none">
              Architect Your <span className="text-primary">Estimate</span>
            </h1>
            <p className="text-muted-foreground text-base lg:text-xl max-w-2xl mx-auto leading-relaxed font-light">
              Fine-tune your infrastructure kernels and mesh parameters to generate a technical cost propagation in real-time.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-12 items-start">
            {/* Control Panel */}
            <div className="lg:col-span-7 space-y-10">
              <Card className="bg-secondary/10 border-white/5 p-8 rounded-[2.5rem] relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                   <Layers className="w-20 h-24 text-primary" />
                </div>
                
                <div className="space-y-10 relative z-10">
                  {/* Category Selection */}
                  <div className="space-y-6">
                    <Label className="text-xs uppercase font-bold tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                      <Zap className="w-3 h-3 text-primary" /> Select Technical Core
                    </Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {CATEGORIES.map((cat) => {
                        const Icon = cat.icon;
                        return (
                          <button
                            key={cat.id}
                            onClick={() => setCategory(cat.id)}
                            className={cn(
                              "p-6 rounded-2xl border transition-all duration-500 flex flex-col items-center gap-4 group",
                              category === cat.id 
                                ? "bg-primary/10 border-primary shadow-lg shadow-primary/10" 
                                : "bg-background border-white/5 hover:border-white/20"
                            )}
                          >
                            <Icon className={cn("w-8 h-8 transition-transform group-hover:scale-110", category === cat.id ? cat.color : "text-muted-foreground")} />
                            <span className={cn("text-[10px] font-bold uppercase tracking-widest", category === cat.id ? "text-foreground" : "text-muted-foreground")}>
                              {cat.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Complexity Slider */}
                  <div className="space-y-6">
                    <div className="flex justify-between items-end">
                      <Label className="text-xs uppercase font-bold tracking-[0.2em] text-muted-foreground">Mesh Complexity</Label>
                      <span className="text-[10px] font-mono font-bold text-primary">
                        {complexity > 75 ? 'ENTERPRISE_CLUSTER' : complexity > 40 ? 'PRODUCTION_MESH' : 'MVP_KERNEL'}
                      </span>
                    </div>
                    <Slider 
                      value={[complexity]} 
                      onValueChange={(val) => setComplexity(val[0])} 
                      max={100} 
                      step={1} 
                      className="py-4"
                    />
                    <p className="text-[10px] text-muted-foreground uppercase leading-relaxed italic">
                      Adjusts redundancy nodes, isolate concurrency, and zero-trust security layers.
                    </p>
                  </div>

                  {/* Timeline Slider */}
                  <div className="space-y-6">
                    <div className="flex justify-between items-end">
                      <Label className="text-xs uppercase font-bold tracking-[0.2em] text-muted-foreground">Propagation Speed</Label>
                      <span className="text-[10px] font-mono font-bold text-accent">
                        {timeline > 75 ? 'STANDARD_SYNC' : timeline > 40 ? 'ACCELERATED' : 'INSTANT_EDGE'}
                      </span>
                    </div>
                    <Slider 
                      value={[timeline]} 
                      onValueChange={(val) => setTimeline(val[0])} 
                      max={100} 
                      step={1} 
                      className="py-4"
                    />
                    <p className="text-[10px] text-muted-foreground uppercase leading-relaxed italic">
                      Defines implementation velocity and deployment cluster priority.
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Results Display */}
            <div className="lg:col-span-5 sticky top-32">
               <Card className="bg-[#050608] border-primary/20 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
                  
                  {/* Pulsing Visual Core */}
                  <div className="flex justify-center mb-12 relative">
                     <div 
                       className="w-32 h-32 rounded-full blur-[60px] animate-pulse opacity-40" 
                       style={{ backgroundColor: pulseColor }}
                     />
                     <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-16 h-16 bg-background border border-white/10 rounded-3xl flex items-center justify-center shadow-2xl transform transition-transform group-hover:scale-110">
                           <Database className="w-8 h-8 text-primary" />
                        </div>
                     </div>
                  </div>

                  <div className="text-center space-y-4 mb-10">
                    <h3 className="text-sm font-bold uppercase tracking-[0.3em] text-muted-foreground">Estimated Infrastructure Cost</h3>
                    <div className="flex flex-col items-center">
                       <span className="text-5xl lg:text-7xl font-editorial tracking-tighter text-white">
                         ${calculation.min.toLocaleString()}
                       </span>
                       <span className="text-sm font-mono text-muted-foreground mt-2 opacity-60">— TO —</span>
                       <span className="text-3xl lg:text-4xl font-editorial tracking-tighter text-primary/80">
                         ${calculation.max.toLocaleString()}
                       </span>
                    </div>
                  </div>

                  <div className="space-y-4 mb-12">
                     <div className="p-4 bg-secondary/20 rounded-2xl border border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                           <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                           <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Mesh Efficiency</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-white">99.4%</span>
                     </div>
                     <div className="p-4 bg-secondary/20 rounded-2xl border border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                           <div className="w-2 h-2 rounded-full bg-blue-400" />
                           <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Core Isolate</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-white uppercase">{category}_v8</span>
                     </div>
                  </div>

                  <Button 
                    onClick={handleSave} 
                    disabled={saving}
                    className="w-full h-16 bg-primary hover:bg-accent text-white font-bold rounded-2xl text-lg gap-3 shadow-xl shadow-primary/20 active:scale-95 transition-all"
                  >
                    {saving ? <Loader2 className="w-6 h-6 animate-spin" /> : <CheckCircle2 className="w-6 h-6" />}
                    Save to My Proposals
                  </Button>

                  <p className="text-[9px] text-center text-muted-foreground uppercase tracking-widest mt-6 leading-relaxed opacity-50">
                    Disclaimer: This is a high-fidelity projection based on V8 mesh parameters. Final propagation cost may vary based on exact neural handshake constraints.
                  </p>
               </Card>

               <div className="mt-8 p-6 bg-primary/5 border border-primary/10 rounded-2xl flex items-start gap-4">
                  <Terminal className="w-5 h-5 text-primary shrink-0 mt-1" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold">Proposal Protocol</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      By saving this estimate, our TEQ Assistant will prioritize your inquiry node for manual architectural review.
                    </p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
