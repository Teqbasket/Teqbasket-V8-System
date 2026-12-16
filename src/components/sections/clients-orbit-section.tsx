'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { Building2, ChevronLeft, ChevronRight, ExternalLink, Pause, Play, ShieldCheck, Loader2 } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useTheme } from 'next-themes';
import { orderBy, where } from 'firebase/firestore';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { normalizeStorageUrl } from '@/lib/media-utils';

type ClientNode = {
  id?: string;
  title?: string;
  image?: string;
  [key: string]: unknown;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

// Accept a saved web address, including a domain entered without https.
// Never turn script URLs or other non-web protocols into links.
function webUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  if (!raw || /[\u0000-\u001f]/.test(raw)) return null;
  if (raw.startsWith('/') && !raw.startsWith('//') && !raw.includes('\\')) return raw;
  let candidate = raw;
  if (raw.startsWith('//')) candidate = 'https:' + raw;
  else if (!/^[a-z][a-z\d+.-]*:/i.test(raw) && /^[^\s/]+\.[^\s/]+/.test(raw)) candidate = 'https://' + raw;
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null;
  } catch {
    return null;
  }
}

function getClientUrl(client: ClientNode): string | null {
  // Prefer the project/work URL when both a project and a company URL exist.
  const sources = [
    client,
    asRecord(client.metadata),
    asRecord(client.links),
    asRecord(client.cta),
  ].filter((source): source is Record<string, unknown> => source !== null);
  const fields = ['projectUrl', 'portfolioUrl', 'workUrl', 'caseStudyUrl', 'liveUrl', 'liveWebsiteUrl', 'projectLink', 'linkUrl', 'externalUrl', 'targetUrl', 'destinationUrl', 'buttonUrl', 'url', 'href', 'link', 'websiteUrl', 'websiteLink', 'website', 'clientUrl'];
  for (const field of fields) {
    for (const source of sources) {
      const value = source[field];
      const nested = asRecord(value);
      const url = webUrl(value) || (nested && (webUrl(nested.href) || webUrl(nested.url)));
      if (url) return url;
    }
  }
  return null;
}

type Point = { x: number; y: number };
type Segment = { length: number; point: (t: number) => Point };

const LAP_MS = 48000;

// A rounded square with four straight sides. Distances are measured along
// the path so tiles travel at a constant speed through the corners.
function makeTrack(size: number, inset: number) {
  const lo = inset;
  const hi = size - inset;
  const radius = Math.min(16, (hi - lo) / 8);
  const straight = hi - lo - 2 * radius;
  const quarter = Math.PI * radius / 2;
  const line = (a: Point, b: Point): Segment => ({
    length: straight,
    point: (t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }),
  });
  const arc = (cx: number, cy: number, start: number): Segment => ({
    length: quarter,
    point: (t) => ({
      x: cx + radius * Math.cos(start + t * Math.PI / 2),
      y: cy + radius * Math.sin(start + t * Math.PI / 2),
    }),
  });
  const segments: Segment[] = [
    line({ x: lo + radius, y: lo }, { x: hi - radius, y: lo }),
    arc(hi - radius, lo + radius, -Math.PI / 2),
    line({ x: hi, y: lo + radius }, { x: hi, y: hi - radius }),
    arc(hi - radius, hi - radius, 0),
    line({ x: hi - radius, y: hi }, { x: lo + radius, y: hi }),
    arc(lo + radius, hi - radius, Math.PI / 2),
    line({ x: lo, y: hi - radius }, { x: lo, y: lo + radius }),
    arc(lo + radius, lo + radius, Math.PI),
  ];
  const length = segments.reduce((sum, segment) => sum + segment.length, 0);
  const path = [
    'M ' + (lo + radius) + ' ' + lo,
    'H ' + (hi - radius),
    'A ' + radius + ' ' + radius + ' 0 0 1 ' + hi + ' ' + (lo + radius),
    'V ' + (hi - radius),
    'A ' + radius + ' ' + radius + ' 0 0 1 ' + (hi - radius) + ' ' + hi,
    'H ' + (lo + radius),
    'A ' + radius + ' ' + radius + ' 0 0 1 ' + lo + ' ' + (hi - radius),
    'V ' + (lo + radius),
    'A ' + radius + ' ' + radius + ' 0 0 1 ' + (lo + radius) + ' ' + lo,
    'Z',
  ].join(' ');

  function pointAt(fraction: number): Point {
    let distance = ((fraction % 1) + 1) % 1 * length;
    for (const segment of segments) {
      if (distance <= segment.length) return segment.point(distance / segment.length);
      distance -= segment.length;
    }
    return segments[0].point(0);
  }
  return { path, pointAt };
}

function initialTileTransform(point: Point, width: number, height: number) {
  return 'translate3d(' + (point.x - width / 2) + 'px,' + (point.y - height / 2) + 'px,0)';
}

function LogoTile({ client, width, height }: { client: ClientNode; width: number; height: number }) {
  const src = normalizeStorageUrl(client.image || null);
  const [failed, setFailed] = useState(false);
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-1 py-1 text-center shadow-[0_3px_10px_rgba(15,40,65,0.10)] dark:border-slate-700 dark:bg-slate-900"
      title={client.title || 'Client'}
    >
      <div className="relative flex shrink-0 items-center justify-center" style={{ width: Math.round(width * 0.55), height: Math.round(height * 0.43) }}>
        {src && !failed ? (
          <Image src={src} alt="" fill unoptimized sizes="64px" className="object-contain" onError={() => setFailed(true)} />
        ) : (
          <Building2 className="h-5 w-5 text-teal-600 dark:text-cyan-300" aria-hidden="true" />
        )}
      </div>
      <span className="w-full break-words text-[9px] font-extrabold uppercase leading-[1.12] text-slate-800 dark:text-slate-100">
        {client.title || 'Client'}
      </span>
    </div>
  );
}

export function ClientsOrbitSection() {
  const { resolvedTheme } = useTheme();
  const reducedMotion = useReducedMotion();
  const [pauseOverride, setPauseOverride] = useState<boolean | null>(null);
  const paused = pauseOverride ?? Boolean(reducedMotion);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(0);
  const [inView, setInView] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<Array<HTMLDivElement | null>>([]);
  const elapsedRef = useRef(0);

  // Keep the same live Firestore sources and ordering as the original section.
  const constraints = useMemo(() => [
    where('category', '==', 'CLIENT_LOGOS'),
    where('status', '==', 'published'),
    where('isDeleted', '==', false),
    orderBy('displayOrder', 'asc'),
  ], []);
  const { data: clients, loading: loadingClients } = useQueryMesh<any>('managed_content', constraints);
  const { data: branding } = useDocMesh<{ logoPrimary?: string; logoDark?: string }>('managed_content', 'branding-configuration');
  const brandLogo = normalizeStorageUrl(
    (resolvedTheme === 'dark' && branding?.logoDark) ? branding.logoDark : (branding?.logoPrimary || null)
  );
  const list: ClientNode[] = useMemo(() => Array.isArray(clients) ? clients : [], [clients]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => setSize(Math.round(stage.getBoundingClientRect().width));
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure);
      observer.observe(stage);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [loadingClients, list.length > 0]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(stage);
    return () => observer.disconnect();
  }, [loadingClients, list.length > 0]);

  // Fewer tiles per lap on narrow screens. Every client remains accessible
  // through the page controls and automatic page advance after each lap.
  const capacity = size < 360 ? 8 : size < 480 ? 10 : 12;
  const pageCount = Math.max(1, Math.ceil(list.length / capacity));
  const currentPage = Math.min(page, pageCount - 1);
  const items = useMemo(
    () => list.slice(currentPage * capacity, (currentPage + 1) * capacity),
    [list, currentPage, capacity]
  );
  const tileWidth = Math.max(52, Math.min(86, Math.round(size * 0.145)));
  const tileHeight = tileWidth + 8;
  const inset = tileHeight / 2 + 5;
  const track = useMemo(() => makeTrack(Math.max(size, 160), inset), [size, inset]);

  const paint = useCallback(() => {
    if (!size || !items.length) return;
    const phase = elapsedRef.current / LAP_MS;
    items.forEach((_, index) => {
      const element = tileRefs.current[index];
      if (!element) return;
      const p = track.pointAt(index / items.length + phase);
      // Only translate the tile. Its logo and text always stay upright.
      element.style.transform = 'translate3d(' + (p.x - tileWidth / 2) + 'px,' + (p.y - tileHeight / 2) + 'px,0)';
    });
  }, [size, items, track, tileWidth, tileHeight]);

  useEffect(() => { paint(); }, [paint]);

  useEffect(() => {
    if (paused || hovered || keyboardFocused || touching || !inView || !size || !items.length) return;
    let frame = 0;
    let previous: number | null = null;
    const tick = (now: number) => {
      if (previous !== null) {
        // Avoid a jump when returning from a background tab.
        elapsedRef.current += Math.min(now - previous, 50);
        if (elapsedRef.current >= LAP_MS) {
          elapsedRef.current %= LAP_MS;
          if (pageCount > 1) setPage((p) => (Math.min(p, pageCount - 1) + 1) % pageCount);
        }
        paint();
      }
      previous = now;
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [paused, hovered, keyboardFocused, touching, inView, size, items.length, pageCount, paint]);

  const changePage = (direction: number) => {
    elapsedRef.current = 0;
    setPage((p) => (Math.min(p, pageCount - 1) + direction + pageCount) % pageCount);
  };

  if (loadingClients && !list.length) {
    return (
      <div className="flex items-center justify-center gap-3 py-20 text-slate-500" role="status">
        <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        <span>Loading clients...</span>
      </div>
    );
  }
  if (!list.length) return null;

  return (
    <section id="clients" className="overflow-hidden bg-slate-50 py-14 text-slate-950 dark:bg-slate-950 dark:text-slate-50 md:py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12">
        <div className="space-y-5 text-center lg:text-left">
          <div className="flex flex-col items-center gap-4 lg:items-start">
            {brandLogo && (
              <div className="relative h-12 w-28">
                <Image src={brandLogo} alt="APN WebWorks" fill unoptimized sizes="112px" className="object-contain lg:object-left" />
              </div>
            )}
            <div className="h-1 w-12 rounded-full bg-lime-500" />
          </div>
          <h2 className="text-3xl font-black uppercase leading-tight tracking-tight sm:text-5xl">Our Clients</h2>
          <p className="text-base font-bold uppercase text-teal-700 dark:text-cyan-300 sm:text-lg">
            Partnerships built around your goals
          </p>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base lg:mx-0">
            Every business has its own customers, challenges, and plans for growth. We work closely with our clients to understand what they need, then design and deliver digital solutions that fit their workflows and budget. From the first discussion through launch and ongoing support, we aim to make technology useful, dependable, and ready to grow with them.
          </p>
          <div className="hidden items-center gap-3 pt-3 text-slate-500 dark:text-slate-400 lg:flex">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Corporate Reputation Mesh</span>
          </div>
        </div>

        <div className="min-w-0">
          <div
            ref={stageRef}
            className="relative mx-auto aspect-square w-full max-w-[580px]"
            onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true); }}
            onPointerLeave={() => { setHovered(false); setTouching(false); }}
            onPointerDown={(event) => { if (event.pointerType !== 'mouse') setTouching(true); }}
            onPointerUp={() => setTouching(false)}
            onPointerCancel={() => setTouching(false)}
            onFocusCapture={(event) => setKeyboardFocused(event.target.matches(':focus-visible'))}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setKeyboardFocused(false);
            }}
          >
            {size > 0 && (
              <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={'0 0 ' + size + ' ' + size} aria-hidden="true">
                <path d={track.path} fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 5" className="text-cyan-500/70 dark:text-cyan-400/70" />
              </svg>
            )}
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-[17%] w-[29%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              {brandLogo ? (
                <div className="relative h-full w-full">
                  <Image src={brandLogo} alt="APN WebWorks" fill unoptimized sizes="160px" className="object-contain" />
                </div>
              ) : (
                <span className="text-center text-xs font-black text-slate-800 dark:text-white sm:text-base">APN WEBWORKS</span>
              )}
            </div>
            {size > 0 && items.map((client, index) => {
              const href = getClientUrl(client);
              const tile = (
                <LogoTile key={(client.image || '') + (client.id || client.title || '')} client={client} width={tileWidth} height={tileHeight} />
              );
              return (
              <div
                key={(client.id || client.title || 'client') + '-' + index}
                ref={(element) => { tileRefs.current[index] = element; }}
                className="absolute left-0 top-0 z-20 will-change-transform"
                style={{
                  width: tileWidth,
                  height: tileHeight,
                  transform: initialTileTransform(track.pointAt(index / items.length), tileWidth, tileHeight),
                }}
              >
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={(client.title || 'Client project') + ' (opens in a new tab)'}
                    className="group relative block h-full w-full rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                  >
                    {tile}
                    <ExternalLink aria-hidden="true" className="pointer-events-none absolute right-1 top-1 h-3 w-3 text-teal-600 opacity-70 dark:text-cyan-300" />
                  </a>
                ) : tile}
              </div>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setPauseOverride(!paused)}
              aria-label={paused ? 'Resume client animation' : 'Pause client animation'}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-xs font-bold uppercase text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              {paused ? 'Resume' : 'Pause'}
            </button>
            {pageCount > 1 && (
              <div className="flex items-center gap-2">
                <button type="button" aria-label="Previous clients" onClick={() => changePage(-1)} className="rounded-lg border border-slate-300 p-2 dark:border-slate-700"><ChevronLeft className="h-4 w-4" /></button>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{currentPage + 1} / {pageCount}</span>
                <button type="button" aria-label="Next clients" onClick={() => changePage(1)} className="rounded-lg border border-slate-300 p-2 dark:border-slate-700"><ChevronRight className="h-4 w-4" /></button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
