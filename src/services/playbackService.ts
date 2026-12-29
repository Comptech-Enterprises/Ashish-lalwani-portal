import type { Playback } from '@/types/domain';
import { findCourseIdByLesson } from './courseService';
import { getEntitlement } from './enrollmentService';

/**
 * Stands in for blob storage: lessonId → video URL.
 * The `chapterN` clips are placeholders, reused in turn. Replace them here.
 */
const VIDEO_URLS: Record<string, string> = {
  l1: encodeURI('/videos/The_Foundations_of_Dubai_s_Real_Estate_Boom (1).mp4'),
  l2: '/videos/chapter2.mp4',
  l3: '/videos/chapter3.mp4',
  l4: '/videos/chapter4.mp4',
  l5: '/videos/chapter5.mp4',
  l6: '/videos/chapter1.mp4',
  l7: '/videos/chapter2.mp4',
  l8: '/videos/chapter3.mp4',
  l9: '/videos/chapter4.mp4',
  l10: '/videos/chapter5.mp4',
  l11: '/videos/chapter1.mp4',
  l12: '/videos/chapter2.mp4',
  l13: '/videos/chapter3.mp4',
  l14: '/videos/chapter4.mp4',
};

// GET /playback/{lessonId}
export async function getPlayback(lessonId: string): Promise<Playback | null> {
  const url = VIDEO_URLS[lessonId];
  const courseId = findCourseIdByLesson(lessonId);
  if (!url || !courseId) return null;
  const { hasAccess } = await getEntitlement(courseId);
  if (!hasAccess) throw new Error('You do not have access to this course.');
  return { url, posterUrl: null };
}
