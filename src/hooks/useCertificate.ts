'use client';

import { useEffect } from 'react';
import { issueCertificateIfEligible } from '@/services/rewardsService';
import { useProgressStore } from '@/store/progressStore';
import { useSessionStore } from '@/store/sessionStore';
import type { Certificate } from '@/types/domain';

/** The user's certificate for a course. It is issued as soon as the course is complete. */
export function useCertificate(courseId: string, complete: boolean): Certificate | undefined {
  const userId = useSessionStore((state) => state.user?.userId);

  useEffect(() => {
    // Issuing is repeat-safe: an existing certificate is returned unchanged.
    if (complete) void issueCertificateIfEligible(courseId);
  }, [complete, courseId]);

  return useProgressStore((state) =>
    userId ? state.learners[userId]?.certificates.find((c) => c.courseId === courseId) : undefined,
  );
}
