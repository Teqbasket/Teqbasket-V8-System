/**
 * @fileOverview Redundant route decommissioned.
 * Redirecting to the primary /consultations registry.
 */
import { redirect } from 'next/navigation';

export default function RedundantConsultationPage() {
  redirect('/consultations');
}
