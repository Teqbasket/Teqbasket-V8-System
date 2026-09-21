import { CMSCategoryManager } from '@/components/cms/cms-category-manager';

/**
 * APN Package Category Registry
 * Manage manual categorization for strategic investment tiers.
 */
export default function PackageCategoriesCmsPage() {
  return <CMSCategoryManager category="PACKAGE_CATEGORY" />;
}
