import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ShieldCheck,
  User,
  Clock,
  Zap,
} from 'lucide-react';
import { adminDb } from '@/core/firebase/admin';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassButton } from '@/components/shared/glass';
import type { Metadata } from 'next';
import type { ManagedContentNode } from '@/types/domain';
import { format } from 'date-fns';
import Link from 'next/link';
import Image from 'next/image';
import { PageBackground } from '@/components/shared/page-background';
import { BlogShareHub } from '@/components/blog/blog-share-hub';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { BlogCommentsPanel } from '@/components/blog/blog-comments-panel';

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getBlogPost(slug: string): Promise<ManagedContentNode | null> {
  if (!adminDb) return null;

  let decodedSlug = slug;
  try {
    decodedSlug = decodeURIComponent(slug);
  } catch {
    // Keep the original slug if it contains a malformed escape sequence.
  }

  try {
    const snap = await adminDb
      .collection('managed_content')
      .where('slug', '==', decodedSlug)
      .where('category', '==', 'BLOG')
      .where('status', '==', 'published')
      .where('isDeleted', '==', false)
      .limit(1)
      .get();

    if (snap.empty) return null;

    const doc = snap.docs[0];
    return { id: doc.id, ...doc.data() } as ManagedContentNode;
  } catch (error) {
    console.error('[BLOG REGISTRY] Node resolution failure:', error);
    return null;
  }
}

/** Decode escaped markup only when the whole field appears to contain encoded HTML. */
function decodeHtmlEntities(value: string): string {
  const namedEntities: Record<string, string> = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: '\u00a0',
  };

  return value.replace(/&(#x[\da-f]+|#\d+|#39|amp|lt|gt|quot|apos|nbsp);/gi, (entity, code: string) => {
    if (code[0] !== '#') return namedEntities[code.toLowerCase()] ?? entity;

    const numeric = code.toLowerCase() === '#39'
      ? 39
      : code.toLowerCase().startsWith('#x')
        ? Number.parseInt(code.slice(2), 16)
        : Number.parseInt(code.slice(1), 10);

    if (!Number.isFinite(numeric) || numeric < 0 || numeric > 0x10ffff) return entity;
    try {
      return String.fromCodePoint(numeric);
    } catch {
      return entity;
    }
  });
}

function prepareBlogDocument(value?: string): { html: string; embeddedCss: string } {
  if (!value) return { html: '', embeddedCss: '' };

  let source = value.trim();
  const containsRealHtmlTags = /<\/?[a-z][^>]*>/i.test(source);
  const containsEscapedHtmlTags = /&lt;\s*\/?\s*[a-z][\s\S]*?&gt;/i.test(source);

  // Some editors save the full HTML document as text (&lt;html&gt;...&lt;/html&gt;).
  if (!containsRealHtmlTags && containsEscapedHtmlTags) {
    source = decodeHtmlEntities(source);
  }

  // Keep CSS from <head> and inline <style> blocks before removing document wrappers.
  // The previous version removed the entire <head>, which also discarded the design CSS.
  const embeddedStyles: string[] = [];
  source = source.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_match, css: string) => {
    embeddedStyles.push(css);
    return '';
  });

  source = source
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<!DOCTYPE[^>]*>/gi, '')
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, '')
    .replace(/<html\b[^>]*>/gi, '')
    .replace(/<\/html>/gi, '')
    .replace(/<body\b[^>]*>/gi, '')
    .replace(/<\/body>/gi, '');

  return { html: source, embeddedCss: embeddedStyles.join('\n') };
}

/**
 * Accept either a CSS declaration block (for example: `color: red;`) or full CSS
 * rules. Full rules should target `.blog-content` to keep the article styles scoped.
 */
function prepareBlogCss(value?: string, embeddedCss = ''): string {
  const css = value?.trim();
  const suppliedCss = !css ? '' : /[{}]/.test(css) ? css : `.blog-content { ${css} }`;
  return [embeddedCss.trim(), suppliedCss].filter(Boolean).join('\n');
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) return { title: 'Article Not Resolved' };

  const seoTitle = post.seo?.title || post.title;
  const seoDesc = post.seo?.description || post.description;
  const seoImage = normalizeStorageUrl(post.seo?.ogImage || post.image);

  return {
    title: seoTitle,
    description: seoDesc,
    openGraph: {
      title: seoTitle,
      description: seoDesc,
      images: seoImage ? [seoImage] : [],
      type: 'article',
    },
    alternates: {
      canonical: post.seo?.canonicalUrl || `/blog/${slug}`,
    },
  };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) notFound();

  const articleDocument = prepareBlogDocument(post.body?.html);
  const cleanHtml = articleDocument.html;
  const scopedCss = prepareBlogCss(post.body?.css, articleDocument.embeddedCss);
  const displayImage = normalizeStorageUrl(post.image);
  const dateLabel = post.lastPublishedAt?.toDate
    ? format(post.lastPublishedAt.toDate(), 'MMMM dd, yyyy')
    : 'Recently';

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col">
        {/* HERO */}
        <section className="relative overflow-hidden bg-[#051426] pt-32 pb-16">
          <PageBackground config={post.metadata?.backgroundConfig} />

          <div className="relative z-10 mx-auto w-full max-w-7xl space-y-8 px-6">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <Link
                href="/blog"
                className="group flex w-fit items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-white/60 transition-all hover:text-white"
              >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                Registry Hub
              </Link>

              <div className="flex items-center justify-center gap-4 sm:justify-end">
                <Badge
                  variant="outline"
                  className="flex h-9 items-center border-white/20 bg-white/5 px-4 font-mono text-[9px] uppercase tracking-widest text-white backdrop-blur-md"
                >
                  ID: {post.displayId}
                </Badge>

                <BlogShareHub
                  data={{
                    title: post.title,
                    description: post.description,
                    image: post.image || '',
                    slug: post.slug,
                    keywords: post.seo?.keywords,
                    displayId: post.displayId,
                    dateLabel,
                  }}
                />
              </div>
            </div>

            <div className="mx-auto max-w-5xl space-y-6 text-center sm:mx-0 sm:text-left">
              <div className="inline-flex items-center gap-3 rounded-full border border-primary/10 bg-primary/5 px-5 py-2 text-[10px] font-black uppercase tracking-[0.4em] text-apn-cyan backdrop-blur-md">
                <Zap className="h-4 w-4 fill-current" />
                Technical Insight
              </div>

              <h1 className="font-headline text-3xl font-black uppercase leading-[1.05] tracking-tighter text-white md:text-5xl lg:text-7xl">
                {post.title}
              </h1>

              <div className="flex flex-wrap items-center justify-center gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-white/50 sm:justify-start">
                <span className="flex items-center gap-2.5">
                  <User className="h-4 w-4 text-apn-cyan" /> APN Team
                </span>
                <span className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-apn-cyan" /> {dateLabel}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ARTICLE + COMMENTS */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-6 pb-32">
          {displayImage && (
            <div className="group relative z-20 -mt-10 mb-16 aspect-[21/9] w-full overflow-hidden rounded-[1.5rem] border-4 border-background shadow-2xl md:rounded-[2rem] md:border-8">
              <Image
                src={displayImage}
                alt={post.title || 'Blog article cover'}
                fill
                className="object-cover transition-transform duration-1000 group-hover:scale-105"
                unoptimized
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            </div>
          )}

          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1fr)_350px] xl:gap-20">
            <article className="relative min-w-0">
              <style
                dangerouslySetInnerHTML={{
                  __html: `
                    .blog-content {
                      box-sizing: border-box;
                      width: 100%;
                      min-width: 0;
                      color: hsl(var(--foreground));
                      font-size: clamp(1rem, 1.15vw, 1.2rem);
                      font-weight: 500;
                      line-height: 1.8;
                      overflow-wrap: anywhere;
                    }
                    .dark .blog-content { color: #e2e8f0; }
                    .blog-content h1,
                    .blog-content h2,
                    .blog-content h3,
                    .blog-content h4 {
                      margin-top: 1.8em;
                      margin-bottom: 0.7em;
                      color: #082a52;
                      font-weight: 800;
                      line-height: 1.2;
                      letter-spacing: -0.02em;
                      text-transform: uppercase;
                    }
                    .dark .blog-content h1,
                    .dark .blog-content h2,
                    .dark .blog-content h3,
                    .dark .blog-content h4 { color: #fff; }
                    .blog-content h1 { font-size: clamp(1.8rem, 4vw, 2.6rem); }
                    .blog-content h2 { font-size: clamp(1.5rem, 3vw, 2rem); }
                    .blog-content h3 { font-size: clamp(1.25rem, 2.4vw, 1.5rem); }
                    .blog-content p { margin-bottom: 1.35em; opacity: 0.9; }
                    .blog-content ul,
                    .blog-content ol { margin: 0 0 1.5em; padding-left: 1.5rem; }
                    .blog-content ul { list-style: disc; }
                    .blog-content ol { list-style: decimal; }
                    .blog-content li { margin-bottom: 0.65em; padding-left: 0.2em; opacity: 0.9; }
                    .blog-content blockquote {
                      margin: 2em 0;
                      padding: 1.25em 1.5em;
                      border-left: 4px solid #0dafbe;
                      border-radius: 0.75rem;
                      background: hsl(var(--secondary) / 0.4);
                      color: #082a52;
                      font-size: 1.05em;
                      font-style: italic;
                    }
                    .dark .blog-content blockquote { background: #ffffff0a; color: #f8fafc; }
                    .blog-content img,
                    .blog-content video { max-width: 100%; height: auto; }
                    .blog-content img {
                      display: block;
                      margin: 2em auto;
                      border: 1px solid hsl(var(--border) / 0.5);
                      border-radius: 1rem;
                      box-shadow: 0 20px 50px rgba(0,0,0,0.12);
                    }
                    .blog-content table { display: block; width: 100%; overflow-x: auto; border-collapse: collapse; }
                    .blog-content th,
                    .blog-content td { border: 1px solid hsl(var(--border)); padding: 0.65rem 0.8rem; text-align: left; }
                    .blog-content strong,
                    .blog-content b { color: #082a52; font-weight: 800; }
                    .dark .blog-content strong,
                    .dark .blog-content b { color: #fff; }
                    .blog-content a { color: #0b9eac; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
                    .blog-content a:hover { opacity: 0.75; }
                    .blog-content pre {
                      max-width: 100%;
                      margin: 1.75em 0;
                      padding: 1.25em;
                      overflow-x: auto;
                      border: 1px solid rgba(255,255,255,0.08);
                      border-radius: 0.75rem;
                      background: #0f172a;
                      color: #f8fafc;
                      font-family: var(--font-mono);
                      font-size: 0.9rem;
                      line-height: 1.6;
                    }
                    .blog-content code { overflow-wrap: anywhere; }
                    ${scopedCss}
                  `,
                }}
              />

              <div className="blog-content" dangerouslySetInnerHTML={{ __html: cleanHtml }} />

              <div className="mt-16 flex flex-col items-center justify-between gap-8 border-t border-border/20 pt-10 sm:flex-row">
                <div className="flex items-center gap-5">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-primary/20 bg-primary/10">
                    <User className="h-7 w-7 text-primary" />
                  </div>
                  <div>
                    <p className="mb-0.5 text-[10px] font-black uppercase tracking-[0.25em] text-muted-foreground">
                      Author Identity
                    </p>
                    <p className="text-lg font-black uppercase tracking-tight">APN Editorial Node</p>
                  </div>
                </div>

                <Link href="/blog">
                  <GlassButton className="group h-12 rounded-full border-primary/20 px-8 text-primary sm:h-14 sm:px-10">
                    <ArrowLeft className="mr-3 h-4 w-4 transition-transform group-hover:-translate-x-1.5" />
                    More Articles
                  </GlassButton>
                </Link>
              </div>
            </article>

            <aside className="w-full lg:sticky lg:top-32">
              <BlogCommentsPanel postId={post.id} className="max-h-[700px]" />
            </aside>
          </div>
        </main>

        <div className="select-none border-t border-border/10 py-12 text-center opacity-40">
          <ShieldCheck className="mx-auto mb-4 h-8 w-8 text-primary" />
          <p className="text-[9px] font-black uppercase tracking-[0.35em] text-foreground">
            APN-BLOG-COMMUNITY • REPUTATION MESH VERIFIED
          </p>
        </div>
      </div>
    </PublicLayoutShell>
  );
}
