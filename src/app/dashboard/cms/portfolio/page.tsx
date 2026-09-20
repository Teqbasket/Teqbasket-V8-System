'use client';

import React from 'react';
import { CMSCategoryManager } from '@/components/cms/cms-category-manager';

/**
 * APN Portfolio Page Architect
 * Entry point for managing the Portfolio Hub configuration and featured case study.
 */
export default function PortfolioCmsPage() {
  return <CMSCategoryManager category="PORTFOLIO_PAGE" />;
}
