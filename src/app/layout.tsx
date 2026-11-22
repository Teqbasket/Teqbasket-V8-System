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

const inter = Inter({ subsets: ['latin'] });

export async function generateMetadata(): Promise<Metadata> {
  // --- ABSOLUTE SAFETY MESH ---
  // Ensuring zero-latency defaults if the registry node is unreachable.
  const defaultMeta = {
    title: 'APN WebWorks | High-Performance Business Systems',
    description: 'Strategic IT solutions and professional digital ecosystems in Canada.',
    rootDomain: 'https://www.apnwebworks.ca'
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
      return new URL(url.startsWith('http') ? url : `https://${url}`);
    } catch {
      return new URL(defaultMeta.rootDomain);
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
