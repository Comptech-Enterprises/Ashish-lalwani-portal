import { coursePercent } from '@/lib/progress';
import { getLearnerData, useProgressStore } from '@/store/progressStore';
import type { Certificate } from '@/types/domain';
import { getCourse } from './courseService';
import { requireUser } from './userService';

function credentialCode(courseId: string): string {
  const random = crypto.randomUUID().replaceAll('-', '').toUpperCase();
  return `ACAD-${courseId.slice(0, 3).toUpperCase()}-${random.slice(0, 4)}-${random.slice(4, 8)}`;
}

// GET /me/certificates
export async function getCertificates(): Promise<Certificate[]> {
  const { userId } = await requireUser();
  return getLearnerData(userId).certificates;
}

// POST /me/certificates
export async function issueCertificateIfEligible(courseId: string): Promise<Certificate | null> {
  const { userId } = await requireUser();
  const course = await getCourse(courseId);
  if (!course) return null;

  // Read after the last await, so two calls at once cannot issue two certificates.
  const data = getLearnerData(userId);
  const existing = data.certificates.find((c) => c.courseId === courseId);
  if (existing) return existing;
  if (coursePercent(course, data.progress[courseId] ?? {}) < 100) return null;

  const certificate: Certificate = {
    certificateId: crypto.randomUUID(),
    userId,
    courseId,
    credentialCode: credentialCode(courseId),
    issuedAt: new Date().toISOString(),
  };
  useProgressStore.getState().updateLearner(userId, (current) => ({
    ...current,
    certificates: [...current.certificates, certificate],
  }));
  return certificate;
}
