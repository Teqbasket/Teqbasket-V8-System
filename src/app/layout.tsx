import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { CustomCursor } from "@/components/shared/custom-cursor";
import { ThemeLoader } from "@/components/shared/theme-loader";
import { MaintenanceGuard } from "@/components/shared/maintenance-guard";
import { SecurityMesh } from "@/components/shared/security-mesh";
import { ThemeProvider } from "@/components/shared/theme-provider";

export const metadata: Metadata = {
  title: 'Teqbasket Solutions | Digital Excellence',
  description: 'Custom software development, cloud solutions, and digital product marketplace for the new generation.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Space+Grotesk:wght@300..700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased selection:bg-primary selection:text-white overflow-x-hidden">
        <FirebaseClientProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
          >
            <ThemeLoader />
            <SecurityMesh />
            <CustomCursor />
            <MaintenanceGuard>
              {children}
            </MaintenanceGuard>
            <Toaster />
          </ThemeProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
