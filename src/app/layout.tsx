import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/toaster';
import { AudioProvider } from '@/components/audio-provider';
import { CurrencyProvider } from '@/components/currency-context';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';
import { PermissionsProvider } from '@/components/permissions-provider';
import { getSEOConfiguration } from '@/app/actions/seo-management';
import { getMaintenanceConfig } from '@/app/actions/maintenance-management';
import { getVerifiedUid } from '@/core/security/server-auth';
import { verifyRole } from '@/core/security/server-permissions';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { CookieConsent } from '@/components/shared/cookie-consent';
import { GoogleAnalytics } from '@/components/shared/google-analytics';

const inter = Inter({ subsets: ['latin'] });

export async function generateMetadata(): Promise<Metadata> {
  // --- ABSOLUTE SAFETY MESH ---
  // Ensuring zero-latency defaults if the registry node is unreachable.
  const defaultMeta = {
    title: 'APN WebWorks | High-Performance Business Systems',
    description: 'Strategic IT solutions and professional digital ecosystems in Canada.',
    rootDomain: 'www.apnwebworks.ca'
  };

  let seo = null;
  try {
    const res = await getSEOConfiguration();
    seo = res && res.success ? res.data : null;
  } catch (e) {
    console.warn('[METADATA MESH] Registry sync failure. Using clinical defaults.');
  }

  // Clinical URL resolution to prevent crash on malformed strings
  const resolveBaseUrl = () => {
    try {
      const url = seo?.canonicalBaseUrl || defaultMeta.rootDomain;
      const protocol = url.startsWith('http') ? '' : 'https://';
      const cleanUrl = url.replace(/\/+$/, '');
      return new URL(`${protocol}${cleanUrl}`);
    } catch {
      return new URL(`https://${defaultMeta.rootDomain}`);
    }
  };

  return {
    title: seo?.defaultTitle || defaultMeta.title,
    description: seo?.defaultDescription || defaultMeta.description,
    metadataBase: resolveBaseUrl(),
    alternates: {
      canonical: '/',
    },
    openGraph: {
      title: seo?.defaultTitle || defaultMeta.title,
      description: seo?.defaultDescription || defaultMeta.description,
      images: seo?.ogImage ? [seo.ogImage] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      site: seo?.twitterHandle,
      title: seo?.defaultTitle || defaultMeta.title,
      description: seo?.defaultDescription || defaultMeta.description,
    },
    robots: {
      index: seo?.robotsIndex ?? true,
      follow: seo?.robotsIndex ?? true,
    },
    verification: {
      google: seo?.googleVerification,
    }
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // --- MAINTENANCE MODE SENTINEL ---
  // Orchestrates high-level blocking of the ecosystem mesh when maintenance is active.
  let isMaintenance = false;
  try {
    const maintenanceRes = await getMaintenanceConfig();
    isMaintenance = !!(maintenanceRes.success && maintenanceRes.data?.isActive);
  } catch (e) {
    console.warn('[MAINTENANCE SENTINEL] Registry handshake interrupted.');
  }

  const headersList = await headers();
  const pathname = headersList.get('x-pathname') || '';

  if (isMaintenance) {
    const uid = await getVerifiedUid();
    const isAdmin = uid ? await verifyRole(uid, ['SUPER_ADMIN', 'OWNER', 'ADMIN']) : false;
    
    // Critical bypass for maintenance page, auth nodes, and system APIs to allow deactivation.
    const isMaintenancePage = pathname === '/maintenance';
    const isAuthPage = pathname.startsWith('/auth');
    const isApiPage = pathname.startsWith('/api');

    if (!isAdmin && !isMaintenancePage && !isAuthPage && !isApiPage) {
      redirect('/maintenance');
    }
  }

  let gaId = '';
  try {
    const seoRes = await getSEOConfiguration();
    gaId = seoRes.data?.googleVerification || '';
  } catch (e) {}

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen bg-background antialiased selection:bg-primary/20`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem={true}
          disableTransitionOnChange
        >
          <CurrencyProvider>
            <AudioProvider>
              <PermissionsProvider>
                {children}
                <CookieConsent />
                <GoogleAnalytics gaId={gaId} />
                <Toaster />
                <FirebaseErrorListener />
              </PermissionsProvider>
            </AudioProvider>
          </CurrencyProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}