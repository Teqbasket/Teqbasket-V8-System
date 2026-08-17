import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/toaster';
import { AudioProvider } from '@/components/audio-provider';
import { CurrencyProvider } from '@/components/currency-context';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'APN Business OS | Operational Intelligence',
  description: 'High-fidelity integrated ecosystem for global enterprise management.',
};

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
