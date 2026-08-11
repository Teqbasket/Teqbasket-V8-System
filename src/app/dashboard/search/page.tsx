
'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  Search, 
  Loader2, 
  Briefcase, 
  Users, 
  ClipboardCheck, 
  FileText, 
  FileSignature, 
  Calendar, 
  Globe, 
  ArrowUpRight,
  ShieldCheck,
  SearchX,
  ChevronRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useUser } from '@/hooks/use-user';
import { executeGlobalSearch, SearchResult, SearchResultType } from '@/app/actions/global-search';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import Link from 'next/link';

const TYPE_CONFIG: Record<SearchResultType, { icon: any, color: string, label: string }> = {
  CLIENT: { icon: Users, color: 'text-primary', label: 'Identity Node' },
  PROJECT: { icon: Briefcase, color: 'text-accent', label: 'Production Mission' },
  TASK: { icon: ClipboardCheck, color: 'text-purple-500', label: 'Mission Task' },
  INVOICE: { icon: FileText, color: 'text-green-500', label: 'Capital Node' },
  AGREEMENT: { icon: FileSignature, color: 'text-orange-500', label: 'Strategic Instrument' },
  BOOKING: { icon: Calendar, color: 'text-blue-500', label: 'Intake Node' },
  DOMAIN: { icon: Globe, color: 'text-cyan-500', label: 'Infrastructure Node' }
};

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q') || '';
  const { user } = useUser();
  
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function performSearch() {
      if (!user || !query) {
        setResults([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const result = await executeGlobalSearch(user.uid, query);
        if (result.success) {
          setResults(result.results);
        } else {
          setError(result.error || 'Search synchronization failed.');
        }
      } finally {
        setLoading(false);
      }
    }

    performSearch();
  }, [query, user]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Synchronizing Global Mesh Results...</p>
      </div>
    );
  }

  if (results.length === 0 && query) {
    return (
      <div className="py-24 text-center space-y-8 animate-fade-in-up">
        <div className="w-24 h-24 bg-secondary/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-border/50">
          <SearchX className="w-10 h-10 text-muted-foreground/40" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-black tracking-tight">No Results Found</h2>
          <p className="text-muted-foreground font-medium">Your query "<span className="text-primary font-bold">{query}</span>" did not resolve to any authorized registry nodes.</p>
        </div>
        <Button onClick={() => router.push('/dashboard')} variant="outline" className="rounded-2xl px-10">Return to Hub</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-black tracking-tight flex items-center gap-3">
          <Search className="w-6 h-6 text-primary" />
          Mesh Resolution: {results.length} Nodes Found
        </h2>
        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 uppercase font-black px-4">
          Query: {query}
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {results.map((result) => {
          const config = TYPE_CONFIG[result.type];
          return (
            <Link key={`${result.type}-${result.id}`} href={result.url}>
              <Card className="border-none glass-card group hover:bg-primary/[0.03] hover:scale-[1.005] transition-all duration-300 overflow-hidden">
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex items-center gap-6 min-w-0">
                    <div className={cn(
                      "w-14 h-14 rounded-2xl flex items-center justify-center border shrink-0 group-hover:scale-110 transition-transform duration-500",
                      "bg-background/50 border-border/50"
                    )}>
                      <config.icon className={cn("w-7 h-7", config.color)} />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-black text-lg tracking-tight truncate group-hover:text-primary transition-colors">{result.title}</h3>
                        <Badge variant="outline" className="font-mono text-[8px] opacity-60 uppercase">{result.displayId}</Badge>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className={cn("text-[9px] font-black uppercase tracking-widest", config.color)}>{config.label}</p>
                        <p className="text-xs text-muted-foreground truncate">{result.subtitle}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-8 shrink-0">
                    {result.status && (
                      <div className="hidden sm:block">
                        <StatusIndicator 
                          status={['ACTIVE', 'APPROVED', 'PAID', 'STABILIZED', 'success'].includes(result.status.toUpperCase()) ? 'success' : 'pending'} 
                          label={result.status} 
                        />
                      </div>
                    )}
                    <ChevronRight className="w-5 h-5 text-muted-foreground/30 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Global Intelligence Assurance */}
      <div className="pt-12 flex items-center justify-center gap-3 opacity-40">
        <ShieldCheck className="w-4 h-4" />
        <p className="text-[8px] font-black uppercase tracking-[0.5em]">Forensic Registry Search • Permission Bound Node</p>
      </div>
    </div>
  );
}

export default function SearchResultsPage() {
  return (
    <div className="space-y-12 pb-32">
      <div className="space-y-2">
        <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
          Global Mesh Query
        </h1>
        <p className="text-muted-foreground text-lg font-medium">
          Clinical resolution of identity and production nodes across the ecosystem.
        </p>
      </div>

      <Suspense fallback={<Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />}>
        <SearchResultsContent />
      </Suspense>
    </div>
  );
}
