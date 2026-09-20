'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { CMSCategoryManager } from '@/components/cms/cms-category-manager';

function CMSPageContent() {
  const searchParams = useSearchParams();
  const cat = (searchParams.get('cat') || 'SYSTEM') as any;

  return <CMSCategoryManager category={cat} />;
}

export default function CMSArchitect() {
  return (
    <Suspense fallback={<div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>}>
      <CMSPageContent />
    </Suspense>
  );
}
