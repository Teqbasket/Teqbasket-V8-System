'use client';

import { useState, useEffect } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, addDoc, serverTimestamp, query, where, orderBy } from 'firebase/firestore';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Star, 
  Send, 
  ShieldCheck, 
  Loader2, 
  Terminal, 
  Activity, 
  Zap, 
  User, 
  Briefcase,
  CheckCircle2,
  Quote
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { sendReviewNotification } from '@/ai/flows/send-review-notification-flow';
import { cn } from "@/lib/utils";

export default function ReviewsPage() {
  const db = useFirestore();
  const [submitting, setSubmitting] = useState(false);
  const [rating, setRating] = useState(5);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    comment: ''
  });

  const reviewsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(
      collection(db, 'reviews'),
      where('status', '==', 'Approved'),
      where('isFeatured', '==', true),
      orderBy('createdAt', 'desc')
    );
  }, [db]);

  const { data: featuredReviews, isLoading } = useCollection(reviewsQuery);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    setSubmitting(true);
    try {
      const data = {
        ...formData,
        rating,
        status: 'Pending',
        isFeatured: false,
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'reviews'), data);
      
      await sendReviewNotification({
        customerName: formData.name,
        customerEmail: formData.email,
        rating,
        comment: formData.comment
      });

      toast({
        title: "Handshake Complete",
        description: "Your technical endorsement has been queued for mesh verification.",
      });
      setFormData({ name: '', email: '', company: '', comment: '' });
      setRating(5);
    } catch (error) {
      toast({
        title: "Propagation Failure",
        description: "The V8 mesh rejected the feedback packet. Try again.",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      
      <main className="pt-28 md:pt-40 lg:pt-48 pb-20 md:pb-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          
          <div className="text-center mb-16 md:mb-24 lg:mb-32">
            <div className="flex items-center justify-center gap-3 text-primary mb-6">
              <Activity className="w-5 h-5 animate-pulse" />
              <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Endorsement Mesh v8.4</span>
            </div>
            <h1 className="text-5xl md:text-8xl lg:text-[10rem] font-editorial tracking-tighter uppercase mb-8 leading-none text-foreground">
              Technical <span className="text-primary">Validation</span>
            </h1>
            <p className="text-sm md:text-2xl text-muted-foreground leading-relaxed max-w-3xl mx-auto font-light">
              Submit your architectural experience telemetry and establish your node in our global network of technical partnerships.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-12 lg:gap-24 items-start mb-24 lg:mb-40">
            
            {/* Endorsement Form */}
            <div className="lg:col-span-6 order-2 lg:order-1">
               <Card className="bg-card border border-border p-8 md:p-12 rounded-[2.5rem] md:rounded-[4rem] shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-[size:40px_40px] pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(rgba(20,102,204,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(20,102,204,0.05) 1px,transparent 1px)' }} />
                  
                  <div className="relative z-10 space-y-10">
                     <div className="space-y-2">
                        <h3 className="text-2xl md:text-4xl font-headline font-bold uppercase tracking-tight text-foreground">Initialize <span className="text-primary">Endorsement</span></h3>
                        <p className="text-[9px] uppercase font-bold tracking-widest text-muted-foreground">Mapping user experience telemetry</p>
                     </div>

                     <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="grid md:grid-cols-2 gap-8">
                           <div className="space-y-3">
                              <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Identity_Node</Label>
                              <Input placeholder="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required className="h-14 bg-background border-border rounded-2xl px-6" />
                           </div>
                           <div className="space-y-3">
                              <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Neural_Inbox</Label>
                              <Input type="email" placeholder="alexander@v8mesh.io" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required className="h-14 bg-background border-border rounded-2xl px-6" />
                           </div>
                        </div>

                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Enterprise_Node</Label>
                           <Input placeholder="Company / Organization (Optional)" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} className="h-14 bg-background border-border rounded-2xl px-6" />
                        </div>

                        <div className="space-y-4">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Satisfaction_Index</Label>
                           <div className="flex gap-4">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <button
                                  key={s}
                                  type="button"
                                  onClick={() => setRating(s)}
                                  className={cn(
                                    "w-12 h-12 rounded-xl border flex items-center justify-center transition-all duration-300",
                                    rating >= s ? "bg-primary/20 border-primary text-primary" : "bg-secondary/20 border-border text-muted-foreground"
                                  )}
                                >
                                  <Star className={cn("w-6 h-6", rating >= s && "fill-current")} />
                                </button>
                              ))}
                           </div>
                        </div>

                        <div className="space-y-3">
                           <Label className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground ml-1">Technical_Feedback</Label>
                           <Textarea 
                             placeholder="Describe your architectural experience with the Teqbasket V8 Ecosystem..." 
                             value={formData.comment} 
                             onChange={e => setFormData({...formData, comment: e.target.value})} 
                             required 
                             rows={5} 
                             className="bg-background border-border rounded-2xl px-6 py-4 resize-none leading-relaxed" 
                           />
                        </div>

                        <Button 
                          type="submit" 
                          disabled={submitting}
                          className="w-full h-16 md:h-20 bg-primary hover:bg-accent text-white font-bold rounded-2xl text-base md:text-xl gap-4 shadow-xl transition-all active:scale-95 uppercase tracking-[0.2em]"
                        >
                          {submitting ? <Loader2 className="w-8 h-8 animate-spin" /> : <Send className="w-8 h-8" />}
                          {submitting ? 'Propagating...' : 'Initialize Dispatch'}
                        </Button>
                     </form>
                  </div>
               </Card>
            </div>

            {/* Featured Mesh */}
            <div className="lg:col-span-6 space-y-12 order-1 lg:order-2">
               <div className="space-y-6">
                  <h3 className="text-3xl lg:text-6xl font-headline font-bold uppercase tracking-tight text-foreground">Verified <br/><span className="text-primary">Nodes</span></h3>
                  <p className="text-muted-foreground text-sm lg:text-lg font-light leading-relaxed max-w-md">
                     Recent performance telemetry and endorsements from our high-bandwidth enterprise partners.
                  </p>
               </div>

               <div className="grid gap-6">
                  {isLoading ? (
                    <div className="py-20 flex justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary/20" /></div>
                  ) : featuredReviews?.map((rev, i) => (
                    <Card key={rev.id} className="bg-secondary/10 border border-border p-8 rounded-[2rem] relative overflow-hidden group hover:border-primary/30 transition-all duration-700 shadow-xl">
                       <div className="absolute top-0 right-0 p-6 opacity-5"><Quote className="w-12 h-12 text-primary" /></div>
                       <div className="relative z-10 space-y-6">
                          <div className="flex items-center gap-4">
                             <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold shadow-xl">
                                {rev.name[0]}
                             </div>
                             <div>
                                <h4 className="font-bold text-foreground uppercase tracking-tight leading-none mb-2">{rev.name}</h4>
                                <div className="flex items-center gap-3">
                                   <Badge variant="outline" className="bg-background/50 border-border text-[8px] uppercase tracking-widest text-muted-foreground">{rev.company || "Individual Node"}</Badge>
                                   <div className="flex items-center gap-0.5 text-yellow-500">
                                      {[...Array(5)].map((_, j) => <Star key={j} className={cn("w-2.5 h-2.5", j < rev.rating ? "fill-current" : "opacity-20")} />)}
                                   </div>
                                </div>
                             </div>
                          </div>
                          <p className="text-sm md:text-base text-muted-foreground italic font-light leading-relaxed">&quot;{rev.comment}&quot;</p>
                          <div className="pt-6 border-t border-border flex items-center justify-between text-[8px] font-mono uppercase text-primary/60">
                             <span>Node_Status: VERIFIED</span>
                             <span>Sync: 99.4%</span>
                          </div>
                       </div>
                    </Card>
                  ))}
               </div>

               <div className="p-10 bg-primary/5 border border-primary/10 rounded-[3rem] text-center space-y-6 shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] to-transparent pointer-events-none" />
                  <Zap className="w-10 h-10 text-primary mx-auto animate-pulse" />
                  <h4 className="text-xl md:text-3xl font-headline font-bold uppercase tracking-tight text-foreground">Your Feedback <br className="hidden md:block" /> <span className="text-primary">Optimizes the Mesh</span></h4>
                  <p className="text-xs text-sm text-muted-foreground leading-relaxed font-light px-4">
                     Every review node establishes essential telemetry that our AI agents use to recalibrate and optimize technical delivery across the planetary edge.
                  </p>
               </div>
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
