'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ShieldCheck, SendHorizontal } from 'lucide-react';
import { orderBy, where } from 'firebase/firestore';
import { useQueryMesh } from '@/hooks/use-db-client';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { GlassButton } from '@/components/shared/glass';
import { HeroAnimation } from './hero-animations';
import { FoundersSection } from './founders';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { PageBackground } from '@/components/shared/page-background';

/** APN WebWorks responsive home hero. Admin-provided copy, colors, links,
 * background, image and animation settings remain supported. */
interface HeroSectionProps {
  data?: any;
}

export function HeroSection({ data }: HeroSectionProps) {
  const clientLogoConstraints = useMemo(() => [
    where('category', '==', 'CLIENT_LOGOS'),
    where('status', '==', 'published'),
    where('isDeleted', '==', false),
    orderBy('displayOrder', 'asc'),
  ], []);
  const { data: clientLogoNodes } = useQueryMesh<any>('managed_content', clientLogoConstraints);
  const orbitClientLogos = useMemo(() => {
    const nodes = Array.isArray(clientLogoNodes) ? clientLogoNodes : [];
    return nodes
      .filter((node) => typeof node?.image === 'string' && node.image.trim())
      .map((node, index) => ({
        id: String(node.id || `client-${index}`),
        name: String(node.title || 'Client'),
        url: normalizeStorageUrl(node.image) || '',
      }))
      .filter((node) => Boolean(node.url))
      .slice(0, 4);
  }, [clientLogoNodes]);

  const textStyle = { color: data?.textColor || undefined };

  const primaryBtnStyle = {
    backgroundColor: data?.primaryButtonColor || undefined,
    color: data?.primaryButtonTextColor || undefined,
  };

  const secondaryBtnStyle = {
    backgroundColor: data?.secondaryButtonColor || undefined,
    color: data?.secondaryButtonTextColor || undefined,
  };

  const backgroundConfig = {
    ...data?.backgroundConfig,
    type: 'solid',
    backgroundColor: data?.backgroundColor || '',
    showDots: data?.backgroundConfig?.showDots ?? true,
  };

  const customTitleLines = typeof data?.title === 'string'
    ? data.title.split('\n').filter(Boolean)
    : null;

  // The existing animationScale setting remains the desktop scale. Use an
  // independent mobile scale so a large desktop setting cannot overwhelm phones.
  const configuredDesktopScale = Number(data?.animationScale);
  const desktopAnimationScale = Number.isFinite(configuredDesktopScale)
    ? Math.min(2.5, Math.max(0.35, configuredDesktopScale))
    : 1;
  const configuredMobileScale = Number(data?.animationScaleMobile);
  const mobileAnimationScale = Number.isFinite(configuredMobileScale)
    ? Math.min(1.15, Math.max(0.45, configuredMobileScale))
    : 0.78;

  return (
    <section
      className="hero-dots relative flex min-h-[600px] flex-col items-center justify-center overflow-hidden bg-[#f7f9fc] pt-24 pb-8 transition-colors duration-700 dark:bg-[#071421] md:min-h-[750px] md:pt-16"
      aria-label="APN WebWorks Hero"
    >
      <PageBackground config={backgroundConfig as any} className="z-0" />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-5 sm:px-6">
        <div className="grid flex-1 grid-cols-1 items-center gap-5 md:grid-cols-12 md:gap-8 lg:gap-12">
          <div className="relative z-20 flex flex-col justify-center space-y-6 py-8 text-center animate-fade-in-up md:col-span-7 md:py-0 md:text-left">
            <div className="inline-flex w-fit items-center gap-3 self-center rounded-full border border-[#0f9f87]/20 bg-white/70 px-4 py-2 text-[9px] font-black uppercase tracking-[0.2em] text-[#082a52] shadow-sm backdrop-blur-xl dark:border-cyan-300/20 dark:bg-slate-900/70 dark:text-cyan-100 md:self-start md:px-5 md:text-[10px] md:tracking-[0.3em]">
              <ShieldCheck className="h-4 w-4 text-[#15966b] dark:text-[#62d8ca]" aria-hidden="true" />
              {data?.badge || 'TRUSTED WEB SOLUTIONS IN CANADA'}
            </div>

            <div className="relative space-y-4 md:space-y-5">
              <h1
                style={textStyle}
                className="font-headline text-4xl font-black uppercase leading-[0.98] tracking-tighter text-[#082a52] dark:text-white sm:text-5xl md:text-5xl lg:text-7xl"
              >
                {customTitleLines ? (
                  customTitleLines.map((line: string, index: number) => (
                    <React.Fragment key={`${line}-${index}`}>
                      <span className={cn(
                        !data?.textColor && index === customTitleLines.length - 1
                          ? 'text-[#80b943] dark:text-[#a5d65e]'
                          : ''
                      )}>
                        {line}
                      </span>
                      {index < customTitleLines.length - 1 && <br className="hidden md:block" />}
                    </React.Fragment>
                  ))
                ) : (
                  <>
                    <span className="text-[#082a52] dark:text-white">WE BUILD</span>
                    <br className="hidden md:block" />
                    <span className="text-[#0f9f9a] dark:text-[#37d0c3]">BETTER WEBSITES</span>
                    <br className="hidden md:block" />
                    <span className="text-[#082a52] dark:text-white">FOR </span>
                    <span className="text-[#80b943] dark:text-[#a5d65e]">YOUR BUSINESS</span>
                  </>
                )}
              </h1>

              <p
                style={{ color: data?.textColor ? `${data.textColor}99` : undefined }}
                className="mx-auto max-w-2xl px-2 text-sm font-medium leading-relaxed tracking-tight text-slate-600 opacity-90 dark:text-slate-300 md:mx-0 md:px-0 md:text-base lg:text-lg"
              >
                {data?.subtitle || 'APN WebWorks helps businesses grow with modern websites, custom software, and reliable technical support.'}
              </p>
            </div>

            <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row sm:gap-4 md:justify-start md:gap-5 md:pt-3">
              <Link href={data?.primaryCtaLink || '/bookings/new'} className="w-full sm:w-auto">
                <button
                  type="button"
                  style={primaryBtnStyle}
                  className="group relative flex h-[52px] w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-[#082a52] via-[#087b91] to-[#13b9be] px-7 text-[10px] font-black uppercase tracking-[0.2em] text-white shadow-[0_16px_36px_rgba(8,42,82,0.22)] outline-none transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_42px_rgba(8,42,82,0.3)] focus-visible:ring-4 focus-visible:ring-cyan-500/25 sm:w-auto sm:px-9 md:h-14 md:gap-4 md:px-11 md:text-[11px]"
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full bg-white/15 transition-transform duration-700 group-hover:translate-x-full" aria-hidden="true" />
                  <SendHorizontal className="relative z-10 h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  <span className="relative z-10">{data?.primaryCtaText || 'Get a Quote'}</span>
                </button>
              </Link>

              <Link href={data?.secondaryCtaLink || '/team'} className="w-full sm:w-auto">
                <GlassButton
                  style={secondaryBtnStyle}
                  className="h-[52px] w-full gap-3 rounded-full border border-[#082a52]/20 bg-white/65 px-7 text-[10px] font-black uppercase tracking-[0.2em] text-[#082a52] transition-all duration-300 hover:-translate-y-1 hover:bg-white dark:border-white/20 dark:bg-slate-900/50 dark:text-white dark:hover:bg-slate-800 sm:w-auto sm:px-9 md:h-14 md:gap-4 md:px-11 md:text-[11px]"
                >
                  {data?.secondaryCtaText || 'Our Team'}
                </GlassButton>
              </Link>
            </div>
          </div>

          <div className="relative z-30 mt-2 flex h-[350px] items-center justify-center overflow-hidden md:col-span-5 md:mt-0 md:h-[600px] md:justify-end md:overflow-visible">
            <div className="pointer-events-none relative z-30 flex h-full w-full items-center justify-center md:justify-end">
              <div
                className="hero-animation-art flex h-[125%] w-[125%] items-center justify-center md:h-[145%] md:w-[145%]"
                style={!data?.heroImage ? ({
                  '--hero-animation-mobile-scale': mobileAnimationScale,
                  '--hero-animation-desktop-scale': desktopAnimationScale,
                } as React.CSSProperties) : undefined}
              >
                {data?.heroImage ? (
                  <div className="relative aspect-square w-[78%] max-w-[460px] overflow-hidden rounded-[2rem] border border-white/70 bg-white/40 shadow-[0_24px_80px_rgba(8,42,82,0.16)] animate-fade-in-up dark:border-white/10 dark:bg-slate-900/40 md:w-[88%] md:rounded-[2.5rem]">
                    <Image
                      src={data.heroImage}
                      alt=""
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-cyan-500/15 via-transparent to-lime-400/10" />
                  </div>
                ) : (
                  <div className="h-full w-full">
                    <HeroAnimation
                      preset={data?.animationPreset || 'GLOBAL_TELEMETRY_ORB'}
                      speed={data?.animationSpeed ?? 1}
                      intensity={1}
                      resolutionScale={desktopAnimationScale}
                      orbitLogos={orbitClientLogos}
                      customCode={data?.customCanvasCode}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 w-full border-t border-[#082a52]/10 pt-5 dark:border-white/10 md:mt-5 md:pt-6">
          <FoundersSection />
        </div>
      </div>

      <style jsx>{`
        .hero-animation-art {
          transform: scale(var(--hero-animation-mobile-scale, 0.78));
          transform-origin: center;
        }
        @media (min-width: 768px) {
          .hero-animation-art {
            transform: scale(var(--hero-animation-desktop-scale, 1));
          }
        }
        .hero-dots {
          background-image: radial-gradient(rgba(8, 42, 82, 0.10) 0.8px, transparent 0.8px);
          background-size: 22px 22px;
        }
        :global(.dark) .hero-dots {
          background-image: radial-gradient(rgba(130, 190, 210, 0.12) 0.8px, transparent 0.8px);
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-dots { scroll-behavior: auto; }
        }
      `}</style>
    </section>
  );
}
