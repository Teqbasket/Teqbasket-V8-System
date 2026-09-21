'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';

/**
 * APN Test Mesh Bootstrap Action
 * 
 * Orchestrates exactly 3 test records for 8 categories.
 * Prefixed with "TEST — " and stabilized in "draft" status.
 * NOTE: Categories are marked as "published" to ensure they show up in CMS selectors.
 */

const TEST_CONFIG = {
  SERVICE_CATEGORY: [
    { title: 'TEST — Cloud Infrastructure', icon: 'Cloud', displayOrder: 100, status: 'published' },
    { title: 'TEST — Software Architecture', icon: 'Code', displayOrder: 101, status: 'published' },
    { title: 'TEST — AI Orchestration', icon: 'Cpu', displayOrder: 102, status: 'published' },
  ],
  SERVICE: [
    { title: 'TEST — V8 Migration Mesh', description: 'Technical discover for planetary scale migrations.', icon: 'Zap' },
    { title: 'TEST — Identity Guard', description: 'Zero-trust identity mesh stabilization.', icon: 'ShieldCheck' },
    { title: 'TEST — Neural Data Flow', description: 'Real-time data flow orchestration.', icon: 'Layers' },
  ],
  INDUSTRY: [
    { title: 'TEST — Technical Discovery', description: 'Operational verticals for research.', icon: 'Search' },
    { title: 'TEST — High-Fidelity Engineering', description: 'Sector-specific engineering protocols.', icon: 'Briefcase' },
    { title: 'TEST — Global Logistics', description: 'Logistics synchronization mesh.', icon: 'Truck' },
  ],
  PACKAGE_CATEGORY: [
    { title: 'TEST — Startup Mesh', icon: 'Rocket', displayOrder: 100, status: 'published' },
    { title: 'TEST — Enterprise OS', icon: 'Building2', displayOrder: 101, status: 'published' },
    { title: 'TEST — Precision Support', icon: 'Headset', displayOrder: 102, status: 'published' },
  ],
  PACKAGES: [
    { title: 'TEST — Starter Discovery', description: 'Baseline technical initiation.', basePrice: 1500 },
    { title: 'TEST — Professional V8', description: 'Complete operational ecosystem.', basePrice: 4500 },
    { title: 'TEST — Planetary Enterprise', description: 'Global scale infrastructure.', basePrice: 12000 },
  ],
  BLOG: [
    { title: 'TEST — The Future of Registry Mesh', description: 'A clinical look at database synchronization.' },
    { title: 'TEST — Forensic Auditing V12', description: 'Hardening technical logs for security.' },
    { title: 'TEST — Stabilization Protocols', description: 'Ensuring zero-latency UI propagation.' },
  ],
  PORTFOLIO: [
    { title: 'TEST — Solis Energy', description: 'A planetary energy management node.' },
    { title: 'TEST — Madela Tech', description: 'Technical discovery portal implementation.' },
    { title: 'TEST — Ganesha Hub', description: 'Logistics orchestration mesh.' },
  ],
  REQUIREMENT: [
    { title: 'TEST — Domain Handshake', instructionalNarrative: 'Please provide registrar access nodes.', onboardingKey: 'infrastructure' },
    { title: 'TEST — Brand Assets', instructionalNarrative: 'Provide vector-based logo artifacts.', onboardingKey: 'branding_assets' },
    { title: 'TEST — Security Credentials', instructionalNarrative: 'Establish technical secret mesh.', onboardingKey: 'required_access' },
  ]
};

export async function bootstrapTestMesh(adminUid: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for bootstrap mission.');

    if (!adminDb) throw new Error('Registry Gateway Offline.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();

    const createRecord = (category: string, data: any) => {
      const ref = adminDb.collection('managed_content').doc();
      const serial = Math.floor(Math.random() * 1000000);
      const displayId = generateAPNId('DOC', serial);
      const slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

      batch.set(ref, {
        ...data,
        id: ref.id,
        displayId,
        slug,
        category,
        status: data.status || 'draft',
        isDeleted: false,
        createdAt: timestamp,
        updatedAt: timestamp,
        createdBy: adminUid,
        metadata: data.metadata || {}
      });
    };

    // Iterate Mesh
    Object.entries(TEST_CONFIG).forEach(([category, records]) => {
      records.forEach(record => createRecord(category, record));
    });

    await batch.commit();

    return { success: true, count: 24 };
  } catch (error: any) {
    console.error('[SEED] Bootstrap Failure:', error.message);
    return { success: false, error: error.message };
  }
}
