'use client';

import React, { useEffect, useState } from 'react';
import Script from 'next/script';

/**
 * APN Google Analytics Sentinel
 * 
 * Orchestrates the conditional injection of GA tracking based on 
 * stabilized user consent.
 */

interface GoogleAnalyticsProps {
  gaId?: string;
}

export function GoogleAnalytics({ gaId }: GoogleAnalyticsProps) {
  const [hasConsent, setHasConsent] = useState(false);

  useEffect(() => {
    // 1. Check existing consent state on mount
    const saved = localStorage.getItem('apn_cookie_consent_v1');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.analytics) setHasConsent(true);
      } catch (e) {}
    }

    // 2. Listen for consent stabilization events from the banner
    const handleConsent = () => setHasConsent(true);
    window.addEventListener('apn_analytics_consent', handleConsent);
    return () => window.removeEventListener('apn_analytics_consent', handleConsent);
  }, []);

  if (!gaId || !hasConsent) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.parent.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${gaId}', {
            page_path: window.location.pathname,
          });
        `}
      </Script>
    </>
  );
}
