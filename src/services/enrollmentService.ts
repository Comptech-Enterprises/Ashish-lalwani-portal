import { getLearnerData, useProgressStore } from '@/store/progressStore';
import type { Access, Entitlement } from '@/types/domain';
import { getCourse } from './courseService';
import { requireUser } from './userService';

// POST /courses/{courseId}/enroll
export async function enroll(courseId: string): Promise<Access> {
  const { userId } = await requireUser();
  if (!(await getCourse(courseId))) throw new Error(`Unknown course: ${courseId}`);

  const existing = getLearnerData(userId).enrollments.find((a) => a.courseId === courseId);
  if (existing) return existing;

  const access: Access = {
    accessId: crypto.randomUUID(),
    userId,
    courseId,
    scopeType: 'ASSIGNED',
    status: 'ACTIVE',
    assignedAt: new Date().toISOString(),
  };
  useProgressStore
    .getState()
    .updateLearner(userId, (data) => ({ ...data, enrollments: [...data.enrollments, access] }));
  return access;
}

// GET /me/enrollments
export async function getMyEnrollments(): Promise<Access[]> {
  const { userId } = await requireUser();
  return getLearnerData(userId).enrollments;
}

// GET /me/entitlements?courseId=
export async function getEntitlement(courseId: string): Promise<Entitlement> {
  const { userId } = await requireUser();
  const hasAccess = getLearnerData(userId).enrollments.some(
    (a) => a.courseId === courseId && a.status === 'ACTIVE',
  );
  return { courseId, hasAccess };
}
