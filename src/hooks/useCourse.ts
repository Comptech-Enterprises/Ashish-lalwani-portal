'use client';

import { useEffect, useState } from 'react';
import { getCourse } from '@/services/courseService';
import type { CourseDetail } from '@/types/domain';

/** `undefined` while loading, `null` if the course cannot be loaded. */
export function useCourse(courseId: string): CourseDetail | null | undefined {
  const [course, setCourse] = useState<CourseDetail | null>();

  useEffect(() => {
    let active = true;
    getCourse(courseId)
      .catch(() => null)
      .then((result) => active && setCourse(result));
    return () => {
      active = false;
    };
  }, [courseId]);

  return course;
}
