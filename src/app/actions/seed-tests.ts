'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import images from '@/app/lib/placeholder-images.json';

/**
 * APN Test Mesh Bootstrap Action
 * 
 * Orchestrates technical discovery nodes for 8 categories.
 * UPDATED: Injected 5 stable initial tools for the Orbit Mesh.
 */

const TEST_CONFIG = {
  SERVICE_CATEGORY: [
    { title: 'TEST — Cloud Infrastructure', icon: 'Cloud', displayOrder: 100, status: 'published' },
    { title: 'TEST — Software Architecture', icon: 'Code', displayOrder: 101, status: 'published' },
    { title: 'TEST — AI Orchestration', icon: 'Cpu', displayOrder: 102, status: 'published' },
  ],
  SERVICE: [
    { title: 'TEST — V8 Migration Mesh', description: 'Technical discovery for planetary scale migrations.', icon: 'Zap', status: 'published' },
    { title: 'TEST — Identity Guard', description: 'Zero-trust identity mesh stabilization.', icon: 'ShieldCheck', status: 'published' },
    { title: 'TEST — Neural Data Flow', description: 'Real-time data flow orchestration.', icon: 'Layers', status: 'published' },
  ],
  INDUSTRY: [
    { title: 'TEST — Technical Discovery', description: 'Operational verticals for research.', icon: 'Search', status: 'published' },
    { title: 'TEST — High-Fidelity Engineering', description: 'Sector-specific engineering protocols.', icon: 'Briefcase', status: 'published' },
    { title: 'TEST — Global Logistics', description: 'Logistics synchronization mesh.', icon: 'Truck', status: 'published' },
  ],
  PACKAGE_CATEGORY: [
    { title: 'TEST — Startup Mesh', icon: 'Rocket', displayOrder: 100, status: 'published' },
    { title: 'TEST — Enterprise OS', icon: 'Building2', displayOrder: 101, status: 'published' },
    { title: 'TEST — Precision Support', icon: 'Headset', displayOrder: 102, status: 'published' },
  ],
  PACKAGES: [
    { title: 'TEST — Starter Discovery', description: 'Baseline technical initiation.', basePrice: 1500, status: 'published' },
    { title: 'TEST — Professional V8', description: 'Complete operational ecosystem.', basePrice: 4500, status: 'published' },
    { title: 'TEST — Planetary Enterprise', description: 'Global scale infrastructure.', basePrice: 12000, status: 'published' },
  ],
  BLOG: [
    { title: 'TEST — Future of Registry Mesh', description: 'A clinical look at database synchronization.', status: 'published' },
    { title: 'TEST — Forensic Auditing V12', description: 'Hardening technical logs for security.', status: 'published' },
    { title: 'TEST — Stabilization Protocols', description: 'Ensuring zero-latency UI propagation.', status: 'published' },
  ],
  PORTFOLIO: [
    { title: 'TEST — Solis Energy', description: 'A planetary energy management node.', status: 'published' },
    { title: 'TEST — Madela Tech', description: 'Technical discovery portal implementation.', status: 'published' },
    { title: 'TEST — Ganesha Hub', description: 'Logistics orchestration mesh.', status: 'published' },
  ],
  REQUIREMENT: [
    { title: 'TEST — Domain Handshake', onboardingKey: 'infrastructure', status: 'published', metadata: { onboardingKey: 'infrastructure', instructionalNarrative: 'Please provide registrar access nodes.', isMandatory: true } },
    { title: 'TEST — Brand Assets', onboardingKey: 'branding_assets', status: 'published', metadata: { onboardingKey: 'branding_assets', instructionalNarrative: 'Provide vector-based logo artifacts.', isMandatory: true } },
    { title: 'TEST — Security Credentials', onboardingKey: 'required_access', status: 'published', metadata: { onboardingKey: 'required_access', instructionalNarrative: 'Establish technical secret mesh.', isMandatory: true } },
  ],
  TECHNOLOGY: [
    { title: 'Node.js', image: images['tech-nodejs'].url, displayOrder: 1, status: 'published' },
    { title: 'Vercel', image: images['tech-vercel'].url, displayOrder: 2, status: 'published' },
    { title: 'AWS', image: images['tech-aws'].url, displayOrder: 3, status: 'published' },
    { title: 'Namecheap', image: 'https://picsum.photos/seed/namecheap/100/100', displayOrder: 4, status: 'published' },
    { title: 'Python', image: 'https://picsum.photos/seed/python/100/100', displayOrder: 5, status: 'published' },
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
      // Use deterministic ID for initial tools to prevent duplication
      const docId = category === 'TECHNOLOGY' ? `tech_${data.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}` : undefined;
      const ref = docId ? adminDb.collection('managed_content').doc(docId) : adminDb.collection('managed_content').doc();
      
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
        metadata: data.metadata || {},
        seo: { title: data.title, description: data.description || '', robotsIndex: true, keywords: [] },
        body: { html: '<h1>' + data.title + '</h1><p>Technical discovery node initialized via bootstrap.</p>', css: '' },
        version: 1
      }, { merge: true });
    };

    // Iterate Mesh
    Object.entries(TEST_CONFIG).forEach(([category, records]) => {
      records.forEach(record => createRecord(category, record));
    });

    await batch.commit();

    return { success: true, count: 29 };
  } catch (error: any) {
    console.error('[SEED] Bootstrap Failure:', error.message);
    return { success: false, error: error.message };
  }
}
