'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { 
  Search, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  Zap, 
  ShieldCheck, 
  Briefcase, 
  Target, 
  Inbox, 
  Loader2,
  AlertCircle,
  MessageSquare,
  Globe,
  Settings,
  CreditCard,
  Headset,
  Info,
  RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/empty-state';
import { cn } from '@/lib/utils';
import Image from 'next/image';

const ICON_MAP: Record<string, any> = {
  General: Info,
  Services: Zap,
  Pricing: CreditCard,
  Projects: Briefcase,
  Support: Headset,
  Info, Zap, CreditCard, Briefcase, Headset
};

/**
 * APN Public FAQ Discovery Hub - STABILIZED v1.2
 * 
 * Clinical public viewport for high-fidelity support orchestration.
 * FIXED: Resolved Registry Handshake Failure by synchronizing queries with composite indexes.
 * IMPLEMENTED: Technical retry handshake for mission-critical data resolution.
 */
export default function FaqPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [openIds, setOpenIds] = useState<string[]>([]);
  const [retryCount, setRetryCount] = useState(0);

  const handleRetry = useCallback(() => {
    setRetryCount(prev => prev + 1);
  }, []);

  // --- REGISTRY HANDSHAKE MESH ---
  // Adding isDeleted filter to match Firestore composite indexes and satisfy security mesh.
  // We use retryCount in useMemo to force a technical re-mount of the query hook on manual retry.
  const catConstraints = useMemo(() => [
    where('category', '==', 'FAQ_CATEGORY'), 
    where('status', '==', 'published'), 
    where('isDeleted', '==', false),
    orderBy('displayOrder', 'asc')
  ], [retryCount]);

  const faqConstraints = useMemo(() => [
    where('category', '==', 'FAQ'), 
    where('status', '==', 'published'), 
    where('isDeleted', '==', false),
    orderBy('displayOrder', 'asc')
  ], [retryCount]);

  const { data: rawCategories, loading: loadingCats, error: catError } = useQueryMesh<any>(
    'managed_content',
    catConstraints
  );

  const { data: rawFaqs, loading: loadingFaqs, error: faqError } = useQueryMesh<any>(
    'managed_content',
    faqConstraints
  );

  const error = catError || faqError;
  const isLoading = loadingCats || loadingFaqs;

  const toggleAccordion = (id: string) => {
    setOpenIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const filteredFaqs = useMemo(() => {
    return rawFaqs.filter(faq => {
      const matchesSearch = faq.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          faq.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'all' || faq.metadata?.faqCategoryId === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [rawFaqs, searchQuery, activeCategory]);

  const groupedFaqs = useMemo(() => {
    const groups: Record<string, any[]> = {};
    
    // Sort logic node: Iterate through categories to maintain display order
    rawCategories.forEach(cat => {
      const items = filteredFaqs.filter(f => f.metadata?.faqCategoryId === cat.id);
      if (items.length > 0) {
        groups[cat.id] = items;
      }
    });

    // Catch items with no category
    const uncategorized = filteredFaqs.filter(f => !f.metadata?.faqCategoryId);
    if (uncategorized.length > 0) {
      groups['uncategorized'] = uncategorized;
    }

    return groups;
  }, [rawCategories, filteredFaqs]);

  return (
    <PublicLayoutShell>
      <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
        
        {/* PHASE 1: ATMOSPHERIC HERO */}
        <section className="relative pt-40 pb-20 px-6 border-b border-border/20 bg-secondary/5">
           <div className="absolute inset-0 -z-10 liquid-mesh opacity-10" />
           <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-8 space-y-6 text-center lg:text-left">
                 <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 px-4 py-1.5 font-black tracking-widest text-[10px] uppercase">
                   HELP CENTER
                 </Badge>
                 <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-gradient leading-none uppercase font-headline">
                    Frequently Asked <br /> Questions
                 </h1>
                 <p className="text-lg text-muted-foreground font-medium max-w-2xl leading-relaxed">
                   Find quick answers to common questions about APN WebWorks, our services, process, pricing, and support.
                 </p>
                 
                 <div className="max-w-xl relative group mt-10">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                    <Input 
                      placeholder='Search FAQs (e.g. "services", "pricing", "support")' 
                      className="pl-14 h-14 rounded-full bg-background border-border shadow-2xl focus:border-primary/60 transition-all text-sm font-bold"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                    />
                 </div>
              </div>
              
              <div className="hidden lg:flex lg:col-span-4 justify-end relative">
                 <div className="relative w-full max-w-sm aspect-video bg-gray-950 rounded-[2.5rem] border-8 border-gray-900 shadow-3xl overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center">
                       <div className="w-24 h-24 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center animate-pulse">
                          <MessageSquare className="w-12 h-12 text-apn-cyan" />
                       </div>
                    </div>
                    {/* Visual node representation from screenshot */}
                    <div className="absolute bottom-6 right-6 flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full border border-white/10 backdrop-blur-md">
                       <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                       <span className="text-[8px] font-black text-white uppercase tracking-widest">Support Active</span>
                    </div>
                 </div>
              </div>
           </div>
        </section>

        {/* PHASE 2: CATEGORY FILTRATION RIBBON */}
        <nav className="sticky top-20 z-50 bg-background/80 backdrop-blur-2xl border-b border-border/10 py-4 px-6">
           <div className="max-w-7xl mx-auto flex overflow-x-auto no-scrollbar justify-center gap-4">
              <button 
                onClick={() => setActiveCategory('all')}
                className={cn(
                  "px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all gap-2 flex items-center shrink-0 border-2",
                  activeCategory === 'all' ? "bg-primary text-white border-primary shadow-xl" : "bg-secondary/20 text-muted-foreground border-transparent hover:border-primary/20"
                )}
              >
                <HelpCircle className="w-3.5 h-3.5" /> All Questions
              </button>
              {rawCategories.map(cat => (
                <button 
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={cn(
                    "px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all gap-2 flex items-center shrink-0 border-2",
                    activeCategory === cat.id ? "bg-primary text-white border-primary shadow-xl" : "bg-secondary/20 text-muted-foreground border-transparent hover:border-primary/20"
                  )}
                >
                  {React.createElement(ICON_MAP[cat.title] || ICON_MAP[cat.icon] || HelpCircle, { className: "w-3.5 h-3.5" })}
                  {cat.title}
                </button>
              ))}
           </div>
        </nav>

        {/* PHASE 3: DISCOVERY REGISTRY */}
        <main className="flex-1 w-full max-w-4xl mx-auto px-6 py-20 space-y-20">
           {isLoading ? (
             <div className="flex flex-col items-center justify-center py-24 gap-4 opacity-40">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
                <p className="text-[10px] font-black uppercase tracking-widest">Syncing Hub...</p>
             </div>
           ) : error ? (
             <div className="py-24 text-center space-y-8 animate-fade-in-up">
                <div className="w-20 h-20 bg-destructive/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-destructive/20 shadow-xl">
                  <AlertCircle className="w-10 h-10 text-destructive" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-black uppercase tracking-tight">Registry Handshake Failed</h2>
                  <p className="text-muted-foreground font-medium max-w-md mx-auto leading-relaxed">
                    The technical discovery mesh for FAQs could not be established. 
                    This node encountered an infrastructure anomaly or missing registry index.
                  </p>
                </div>
                <Button 
                  variant="outline" 
                  onClick={handleRetry} 
                  className="rounded-full px-12 h-14 gap-3 font-black uppercase text-xs tracking-widest border-border hover:bg-secondary/5 transition-all shadow-2xl"
                >
                  <RotateCcw className="w-4 h-4" /> Retry Handshake
                </Button>
             </div>
           ) : Object.keys(groupedFaqs).length === 0 ? (
             <EmptyState icon={Search} title="No Results Found" description="Try adjusting your query parameters or selecting a different category node." />
           ) : (
             <div className="space-y-20">
                {rawCategories.map(cat => {
                   const items = groupedFaqs[cat.id];
                   if (!items) return null;
                   const Icon = ICON_MAP[cat.title] || ICON_MAP[cat.icon] || HelpCircle;

                   return (
                     <div key={cat.id} className="space-y-8 animate-fade-in-up">
                        <div className="flex items-center gap-4 border-l-4 border-primary pl-6">
                           <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner">
                              <Icon className="w-5 h-5 text-primary" />
                           </div>
                           <h2 className="text-2xl font-black tracking-tight uppercase leading-none">{cat.title}</h2>
                        </div>

                        <div className="space-y-3">
                           {items.map((faq) => {
                             const isOpen = openIds.includes(faq.id);
                             return (
                               <Card 
                                 key={faq.id} 
                                 className={cn(
                                   "border-none glass-card transition-all duration-500 overflow-hidden group rounded-2xl",
                                   isOpen ? "shadow-2xl border-primary/20 bg-primary/[0.02]" : "hover:bg-secondary/20 border-transparent"
                                 )}
                               >
                                 <button 
                                   onClick={() => toggleAccordion(faq.id)}
                                   className="w-full text-left p-6 md:p-8 flex items-center justify-between gap-6 outline-none"
                                 >
                                    <span className={cn(
                                      "text-sm md:text-base font-black transition-colors",
                                      isOpen ? "text-primary" : "text-foreground"
                                    )}>
                                      {faq.title}
                                    </span>
                                    {isOpen ? <ChevronUp className="w-5 h-5 text-primary" /> : <ChevronDown className="w-5 h-5 text-muted-foreground opacity-40 group-hover:opacity-100" />}
                                 </button>
                                 <AnimatePresence>
                                    {isOpen && (
                                      <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.4, ease: "circOut" }}
                                      >
                                         <div className="px-8 pb-8 md:px-10 md:pb-10 pt-0">
                                            <div className="h-[1px] w-full bg-border/20 mb-6" />
                                            <p className="text-sm md:text-base font-medium text-muted-foreground leading-relaxed">
                                              {faq.description}
                                            </p>
                                         </div>
                                      </motion.div>
                                    )}
                                 </AnimatePresence>
                               </Card>
                             );
                           })}
                        </div>
                     </div>
                   );
                })}
             </div>
           )}
        </main>

        {/* PHASE 4: REPUTATION FOOTER */}
        <section className="py-20 border-t border-border/10 bg-secondary/5">
           <div className="max-w-7xl mx-auto px-6 text-center space-y-10 opacity-30 select-none">
              <div className="flex items-center justify-center gap-8">
                 <div className="h-px w-24 bg-foreground" />
                 <ShieldCheck className="w-8 h-8 text-primary" />
                 <div className="h-px w-24 bg-foreground" />
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.5em] text-muted-foreground max-w-lg mx-auto leading-loose">
                APN-HELP-HUB-STABILIZED • REGISTRY NODE 01 • GLOBAL BUSINESS OS MESH
              </p>
           </div>
        </section>
      </div>
      
      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </PublicLayoutShell>
  );
}
