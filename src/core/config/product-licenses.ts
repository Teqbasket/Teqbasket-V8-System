import { ProductLicenseMapping } from '@/types/domain';

/**
 * APN Product License Mapping Mesh
 * 
 * Static configuration for linking local Business OS packages to 
 * the external APN License Platform.
 * Architected to support future Firestore migration.
 */
export const PRODUCT_LICENSE_MAPPINGS: ProductLicenseMapping[] = [
  {
    businessOsProductId: 'package-starter',
    licensePlatformProductId: 'lp-starter-mesh',
    productName: 'Starter Ecosystem',
    licenseRequired: true,
    defaultLicenseType: 'monthly',
    defaultPlan: 'STARTER',
    allowedLicenseTypes: ['monthly', 'yearly'],
    active: true,
    supportDurationMonths: 12,
    updatesDurationMonths: 12
  },
  {
    businessOsProductId: 'package-pro',
    licensePlatformProductId: 'lp-pro-mesh',
    productName: 'Professional V8 Mesh',
    licenseRequired: true,
    defaultLicenseType: 'monthly',
    defaultPlan: 'PRO',
    allowedLicenseTypes: ['monthly', 'yearly', 'lifetime'],
    active: true,
    supportDurationMonths: 12,
    updatesDurationMonths: 12
  },
  {
    businessOsProductId: 'package-enterprise',
    licensePlatformProductId: 'lp-ent-mesh',
    productName: 'Planetary Enterprise OS',
    licenseRequired: true,
    defaultLicenseType: 'yearly',
    defaultPlan: 'ENTERPRISE',
    allowedLicenseTypes: ['yearly', 'lifetime'],
    active: true,
    supportDurationMonths: 24,
    updatesDurationMonths: 24
  }
];
