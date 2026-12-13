'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  Copy,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Search,
  ShieldCheck,
  Terminal,
  AlertCircle,
} from 'lucide-react';
import { where, orderBy } from 'firebase/firestore';
import { format } from 'date-fns';
import { useQueryMesh } from '@/hooks/use-db-client';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';
import { normalizeStorageUrl } from '@/lib/media-utils';
import type { ManagedContentNode } from '@/types/domain';
import { cn } from '@/lib/utils';

const BLOG_CATEGORIES = [
  'All Posts',
  'Development',
  'Design',
  'Business',
  'Technology',
  'News',
];

function getDateLabel(value: any) {
  if (!value) return 'Recently';

  try {
    const date = typeof value?.toDate === 'function' ? value.toDate() : new Date(value);
    return Number.isNaN(date.getTime()) ? 'Recently' : format(date, 'MMM dd, yyyy');
  } catch {
    return 'Recently';
  }
}

function getPostHref(post: any) {
  return `/blog/${post.slug || post.id}`;
}

export default function BlogListingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Posts');
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();
  const isStaffMember = permissionsLoaded && profile?.roles?.some((role: string) => role !== 'CLIENT');

  const { data: posts, loading, error } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'BLOG'),
      where('isDeleted', '==', false),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc'),
    ],
  );

  const safePosts = Array.isArray(posts) ? posts : [];

  const filteredPosts = useMemo(() => {
    const search = searchQuery.trim().toLowerCase();

    return safePosts.filter((post: any) => {
      const title = String(post.title || '').toLowerCase();
      const description = String(post.description || '').toLowerCase();
      const matchesSearch = !search || title.includes(search) || description.includes(search);
      const tags = Array.isArray(post.metadata?.tags) ? post.metadata.tags : [];
      const matchesCategory =
        selectedCategory === 'All Posts' ||
        post.metadata?.blogCategory === selectedCategory ||
        tags.some((tag: string) => String(tag).toUpperCase() === selectedCategory.toUpperCase());

      return matchesSearch && matchesCategory;
    });
  }, [safePosts, searchQuery, selectedCategory]);

  const featuredPost = filteredPosts[0];
  const otherPosts = filteredPosts.slice(1);

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;

    const message = err.message || 'Unknown Firestore error';
    const indexUrl = message.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = err.code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mx-auto mt-6 max-w-2xl space-y-4 rounded-2xl border border-red-400/25 bg-red-950/30 p-5 text-left">
        <div className="flex items-center gap-3 border-b border-red-300/15 pb-3">
          <Terminal className="h-4 w-4 text-red-300" />
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-red-200">Admin diagnostic</h3>
          <Badge variant="destructive" className="ml-auto font-mono text-[10px]">{errorCode}</Badge>
        </div>
        <p className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-red-100/80">{message}</p>
        <div className="flex flex-wrap gap-2">
          {indexUrl && (
            <Button size="sm" onClick={() => window.open(indexUrl, '_blank', 'noopener,noreferrer')}>
              <ExternalLink className="mr-2 h-3.5 w-3.5" /> Create Firestore index
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              navigator.clipboard.writeText(message);
              toast({ title: 'Error details copied' });
            }}
          >
            <Copy className="mr-2 h-3.5 w-3.5" /> Copy details
          </Button>
        </div>
      </div>
    );
  };

  return (
    <PublicLayoutShell>
      <main className="min-h-screen overflow-hidden bg-background text-foreground dark:bg-[#06111f] dark:text-slate-100">
        {/* Hero: CSS gradients only; no background image */}
        <section className="relative border-b border-cyan-300/10">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,190,220,0.10),transparent_42%),linear-gradient(135deg,#f8fbff_0%,#edf7fb_55%,#f8fbff_100%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(0,190,220,0.15),transparent_42%),linear-gradient(135deg,#06111f_0%,#071a2b_55%,#06111f_100%)]" />
          <div className="relative mx-auto max-w-7xl px-4 pb-7 pt-16 sm:px-8 sm:pb-10 sm:pt-24">
            <div className="max-w-4xl">
              <span className="mb-3 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-300">
                <span className="h-1.5 w-1.5 rounded-full bg-lime-400" /> APN WebWorks Insights
              </span>
              <h1 className="text-5xl font-black leading-none tracking-[-0.06em] sm:text-7xl md:text-8xl">
                OUR <span className="text-cyan-700 dark:text-cyan-300">BLOG</span>
              </h1>
              <p className="mt-4 max-w-xl border-l-2 border-cyan-500 pl-4 text-sm leading-relaxed text-muted-foreground dark:border-cyan-300 dark:text-slate-300 sm:text-base">
                Advice, guides, and business tips from our team to help your business grow.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-4 xl:flex-row xl:items-center sm:mt-7">
              <div className="relative w-full max-w-md shrink-0">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-200/60" />
                <Input
                  placeholder="Search articles..."
                  aria-label="Search blog articles"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="h-10 rounded-xl border-border bg-background/90 pl-11 text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-cyan-500/40 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-slate-500 dark:focus-visible:ring-cyan-300/50"
                />
              </div>
              <div className="-mx-4 flex flex-nowrap gap-2 overflow-x-auto overscroll-x-contain px-4 pb-2 touch-pan-x sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0" aria-label="Blog categories" style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
                {BLOG_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    aria-pressed={selectedCategory === category}
                    className={cn(
                      'shrink-0 rounded-lg border px-3 py-2 text-[9px] font-bold uppercase tracking-[0.12em] transition-colors sm:px-4',
                      selectedCategory === category
                        ? 'border-cyan-300 bg-cyan-300 text-[#06111f]'
                        : 'border-border bg-secondary/60 text-muted-foreground hover:border-cyan-500/50 hover:text-cyan-700 dark:border-white/15 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-cyan-300/60 dark:hover:text-cyan-200',
                    )}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Featured article */}
        <section className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-8 sm:py-10">
          {loading ? (
            <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin text-cyan-300" />
              <p className="text-[10px] font-bold uppercase tracking-[0.2em]">Loading articles</p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-300/20 bg-red-950/20 px-5 py-12 text-center">
              <AlertCircle className="mx-auto h-10 w-10 text-red-300" />
              <h2 className="mt-4 text-lg font-bold">Blog posts could not load</h2>
              <p className="mt-2 text-sm text-muted-foreground">Please check the connection and try again.</p>
              {renderDiagnosticPanel(error)}
              <Button variant="outline" className="mt-5" onClick={() => window.location.reload()}>
                <RotateCcw className="mr-2 h-4 w-4" /> Try again
              </Button>
            </div>
          ) : featuredPost ? (
            <div>
              <Link href={getPostHref(featuredPost)} className="group block">
                <Card className="grid overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-lg transition-colors hover:border-cyan-500/40 dark:border-cyan-200/15 dark:bg-[#0a1b2a] dark:shadow-[0_18px_55px_rgba(0,0,0,0.28)] dark:hover:border-cyan-300/50 lg:grid-cols-[1.08fr_0.92fr]" style={{ borderRadius: '10px' }}>
                  <div className="relative min-h-52 bg-muted dark:bg-slate-900 sm:min-h-72 lg:min-h-[330px]">
                    {featuredPost.image ? (
                      <Image
                        src={normalizeStorageUrl(featuredPost.image)}
                        alt={featuredPost.title || 'Featured blog article'}
                        fill
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                        unoptimized
                      />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-cyan-100 to-slate-100 dark:from-cyan-950 dark:to-slate-950">
                        <ImageIcon className="h-12 w-12 text-cyan-200/40" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-card/80 dark:lg:to-[#0a1b2a]/80" />
                  </div>
                  <div className="flex flex-col justify-center p-5 sm:p-7 lg:p-9">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <Badge className="border border-cyan-500/30 bg-cyan-500/10 text-[9px] font-semibold text-cyan-800 hover:bg-cyan-500/10 dark:border-cyan-300/30 dark:bg-cyan-300/10 dark:text-cyan-200 dark:hover:bg-cyan-300/10">
                        {featuredPost.displayId || 'FEATURED ARTICLE'}
                      </Badge>
                      <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground dark:text-slate-400">
                        <CalendarDays className="h-3.5 w-3.5 text-cyan-700 dark:text-cyan-300" />
                        {getDateLabel(featuredPost.lastPublishedAt)}
                      </span>
                    </div>
                    <h2 className="mt-5 text-2xl font-black uppercase leading-[1.02] tracking-tight text-card-foreground transition-colors group-hover:text-cyan-700 dark:text-white dark:group-hover:text-cyan-200 sm:text-3xl lg:text-4xl">
                      {featuredPost.title}
                    </h2>
                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted-foreground dark:text-slate-300">
                      {featuredPost.description || 'Explore practical ideas and insights from the APN WebWorks team.'}
                    </p>
                    <span className="mt-6 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">
                      Read article <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Card>
              </Link>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border px-5 py-14 text-center text-sm text-muted-foreground dark:border-white/15">
              No articles match your search. Try another keyword or category.
            </div>
          )}
        </section>

        {/* Other articles */}
        {!loading && !error && featuredPost && (
          <section className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-8 sm:pb-16">
            <div className="mb-5 flex items-center gap-4">
              <h2 className="shrink-0 text-xl font-black uppercase tracking-tight sm:text-2xl">More Insights</h2>
              <div className="h-px flex-1 bg-cyan-300/25" />
              <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-cyan-800 dark:text-cyan-200/70">{filteredPosts.length} articles</span>
            </div>

            {otherPosts.length === 0 ? (
              <div className="rounded-xl border border-border bg-card px-4 py-9 text-center text-sm text-muted-foreground dark:border-white/10 dark:bg-white/[0.025]">
                No additional articles in this category.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {otherPosts.map((post: any, index: number) => {
                  const isTallCard = index === 0;
                  return (
                    <div
                      key={post.id}
                      className={cn(isTallCard && 'lg:row-span-2')}
                    >
                      <Link href={getPostHref(post)} className="group block h-full">
                        <Card className={cn(
                          'h-full overflow-hidden rounded-lg border border-border bg-card text-card-foreground transition-colors duration-200 hover:border-cyan-500/40 dark:border-white/10 dark:bg-[#0a1b2a] dark:hover:border-cyan-300/45 dark:hover:bg-[#0d2233] md:hover:-translate-y-0.5',
                          isTallCard ? 'flex flex-col' : 'grid grid-cols-1 md:grid-cols-[0.8fr_1.2fr]',
                        )} style={{ borderRadius: '10px' }}>
                          <div className={cn(
                            'relative bg-muted dark:bg-slate-900',
                            isTallCard ? 'aspect-[16/9] w-full' : 'min-h-40 md:min-h-48',
                          )}>
                            {post.image ? (
                              <Image
                                src={normalizeStorageUrl(post.image)}
                                alt={post.title || 'Blog article'}
                                fill
                                sizes="(max-width: 640px) 100vw, 50vw"
                                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                unoptimized
                              />
                            ) : (
                              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-cyan-100 to-slate-100 dark:from-cyan-950 dark:to-slate-950">
                                <ImageIcon className="h-9 w-9 text-cyan-200/40" />
                              </div>
                            )}
                          </div>
                          <div className="flex min-w-0 flex-col p-4 sm:p-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <Badge variant="outline" className="h-5 border-cyan-500/30 px-2 text-[8px] font-semibold uppercase text-cyan-800 dark:border-cyan-300/30 dark:text-cyan-200">
                                {post.metadata?.blogCategory || 'Development'}
                              </Badge>
                              <span className="inline-flex items-center gap-1 text-[8px] font-medium uppercase tracking-wider text-muted-foreground dark:text-slate-500">
                                <Clock3 className="h-3 w-3" /> {getDateLabel(post.lastPublishedAt)}
                              </span>
                            </div>
                            <h3 className="mt-3 line-clamp-2 text-base font-extrabold uppercase leading-tight text-card-foreground transition-colors group-hover:text-cyan-700 dark:text-white dark:group-hover:text-cyan-200 sm:text-lg">
                              {post.title || 'Untitled article'}
                            </h3>
                            <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted-foreground dark:text-slate-400">
                              {post.description || 'Read the latest update from APN WebWorks.'}
                            </p>
                            <span className="mt-auto inline-flex items-center gap-2 pt-4 text-[9px] font-bold uppercase tracking-[0.18em] text-cyan-700 dark:text-cyan-300">
                              Explore <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                            </span>
                          </div>
                        </Card>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>
    </PublicLayoutShell>
  );
}
