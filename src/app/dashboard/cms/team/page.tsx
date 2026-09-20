'use client';

import React from 'react';
import { CMSCategoryManager } from '@/components/cms/cms-category-manager';

/**
 * APN Team Page Architect
 * Entry point for managing the Team Page configuration mesh.
 */
export default function TeamCmsPage() {
  return <CMSCategoryManager category="TEAM" />;
}
