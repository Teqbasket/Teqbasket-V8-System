import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/toaster';
import { AudioProvider } from '@/components/audio-provider';
import { CurrencyProvider } from '@/components/currency-context';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';
import { getSEOConfiguration } from '@/app/actions/seo-management';

const inter = Inter({ subsets: ['latin'] });

export async function generateMetadata(): Promise<Metadata> {
  let seo = null;
  try {
    const res = await getSEOConfiguration();
    seo = res.success ? res.data : null;
  } catch (e) {
    console.warn('[LAYOUT] Metadata synchronization failure.');
  }

  return {
    title: seo?.defaultTitle || 'APN Business OS | Operational Intelligence',
    description: seo?.defaultDescription || 'High-fidelity integrated ecosystem for global enterprise management.',
    metadataBase: new URL(seo?.canonicalBaseUrl || 'https://apnwebworks.ca'),
    alternates: {
      canonical: '/',
    },
    openGraph: {
      title: seo?.defaultTitle || 'APN Business OS',
      description: seo?.defaultDescription || 'Strategic Enterprise Architecture',
      images: seo?.ogImage ? [seo.ogImage] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      site: seo?.twitterHandle,
      title: seo?.defaultTitle,
      description: seo?.defaultDescription,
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
          enableSystem
          disableTransitionOnChange
        >
          <CurrencyProvider>
            <AudioProvider>
              {children}
              <Toaster />
              <FirebaseErrorListener />
            </AudioProvider>
          </CurrencyProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
