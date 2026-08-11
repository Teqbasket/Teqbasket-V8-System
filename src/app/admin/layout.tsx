'use client';

import { redirect } from 'next/navigation';

export default function DecommissionedAdminLayout({ children }: { children: React.ReactNode }) {
  // Lock the admin terminal for the project reset
  return (
    <div className="h-screen flex items-center justify-center p-6 text-center">
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Admin Terminal Decommissioned</h1>
        <p className="text-muted-foreground">The previous administrative registry has been purged.</p>
        <button onClick={() => window.location.href = '/'} className="text-primary font-bold hover:underline">
          Return to New Home
        </button>
      </div>
    </div>
  );
}
