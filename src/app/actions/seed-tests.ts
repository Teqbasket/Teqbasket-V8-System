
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
 * UPDATED: Ensured displayOrder and status are present for all nodes to satisfy public query mesh.
 */

const TEST_CONFIG = {
  SERVICE_CATEGORY: [
    { title: 'Cloud Infrastructure', icon: 'Cloud', displayOrder: 100, status: 'published' },
    { title: 'Software Architecture', icon: 'Code', displayOrder: 101, status: 'published' },
    { title: 'AI Orchestration', icon: 'Cpu', displayOrder: 102, status: 'published' },
  ],
  SERVICE: [
    { title: 'V8 Migration Mesh', description: 'Technical discovery for planetary scale migrations.', icon: 'Zap', displayOrder: 1, status: 'published' },
    { title: 'Identity Guard', description: 'Zero-trust identity mesh stabilization.', icon: 'ShieldCheck', displayOrder: 2, status: 'published' },
    { title: 'Neural Data Flow', description: 'Real-time data flow orchestration.', icon: 'Layers', displayOrder: 3, status: 'published' },
  ],
  INDUSTRY: [
    { title: 'Technical Discovery', description: 'Operational verticals for research.', icon: 'Search', displayOrder: 1, status: 'published' },
    { title: 'High-Fidelity Engineering', description: 'Sector-specific engineering protocols.', icon: 'Briefcase', displayOrder: 2, status: 'published' },
    { title: 'Global Logistics', description: 'Logistics synchronization mesh.', icon: 'Truck', displayOrder: 3, status: 'published' },
  ],
  PACKAGE_CATEGORY: [
    { title: 'Startup Mesh', icon: 'Rocket', displayOrder: 100, status: 'published' },
    { title: 'Enterprise OS', icon: 'Building2', displayOrder: 101, status: 'published' },
    { title: 'Precision Support', icon: 'Headset', displayOrder: 102, status: 'published' },
  ],
  PACKAGES: [
    { title: 'Starter Discovery', description: 'Baseline technical initiation.', displayOrder: 1, basePrice: 1500, status: 'published' },
    { title: 'Professional V8', description: 'Complete operational ecosystem.', displayOrder: 2, basePrice: 4500, status: 'published' },
    { title: 'Planetary Enterprise', description: 'Global scale infrastructure.', displayOrder: 3, basePrice: 12000, status: 'published' },
  ],
  BLOG: [
    { title: 'Future of Registry Mesh', description: 'A clinical look at database synchronization.', displayOrder: 1, status: 'published' },
    { title: 'Forensic Auditing V12', description: 'Hardening technical logs for security.', displayOrder: 2, status: 'published' },
    { title: 'Stabilization Protocols', description: 'Ensuring zero-latency UI propagation.', displayOrder: 3, status: 'published' },
  ],
  PORTFOLIO: [
    { title: 'Solis Energy', description: 'A planetary energy management node.', displayOrder: 1, status: 'published' },
    { title: 'Madela Tech', description: 'Technical discovery portal implementation.', displayOrder: 2, status: 'published' },
    { title: 'Ganesha Hub', description: 'Logistics orchestration mesh.', displayOrder: 3, status: 'published' },
  ],
  REQUIREMENT: [
    { title: 'Domain Handshake', onboardingKey: 'infrastructure', displayOrder: 1, status: 'published', metadata: { onboardingKey: 'infrastructure', instructionalNarrative: 'Please provide registrar access nodes.', isMandatory: true } },
    { title: 'Brand Assets', onboardingKey: 'branding_assets', displayOrder: 2, status: 'published', metadata: { onboardingKey: 'branding_assets', instructionalNarrative: 'Provide vector-based logo artifacts.', isMandatory: true } },
    { title: 'Security Credentials', onboardingKey: 'required_access', displayOrder: 3, status: 'published', metadata: { onboardingKey: 'required_access', instructionalNarrative: 'Establish technical secret mesh.', isMandatory: true } },
  ],
  SYSTEM: [
    { title: 'ERP - Resource Planning', description: 'High-fidelity enterprise resource planning node.', displayOrder: 1, status: 'published', icon: 'Cpu' },
    { title: 'CRM - Identity Mesh', description: 'Centralized client relationship management mesh.', displayOrder: 2, status: 'published', icon: 'Users' },
    { title: 'LMS - Intelligence Hub', description: 'Planetary scale learning management system.', displayOrder: 3, status: 'published', icon: 'Layers' },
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
      // Use deterministic ID for initial tools and systems to prevent duplication
      const deterministicCategories = ['TECHNOLOGY', 'SYSTEM'];
      const docId = deterministicCategories.includes(category) ? `${category.toLowerCase()}_${data.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}` : undefined;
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

    return { success: true, count: 32 };
  } catch (error: any) {
    console.error('[SEED] Bootstrap Failure:', error.message);
    return { success: false, error: error.message };
  }
}
