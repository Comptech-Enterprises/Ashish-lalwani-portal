import courseSeed from '@/data/seed/course.json';
import statsSeed from '@/data/seed/courseStats.json';
import { combineStats } from '@/lib/progress';
import { hydrateStores } from '@/store/hydration';
import { useProgressStore } from '@/store/progressStore';
import type { Course, CourseDetail, Instructor } from '@/types/domain';

const course = courseSeed.course as Course;
const instructor: Instructor = courseSeed.instructor;

// GET /courses/{courseId}
export async function getCourse(courseId: string): Promise<CourseDetail | null> {
  await hydrateStores();
  const stats = statsSeed.find((entry) => entry.courseId === courseId);
  if (course.courseId !== courseId || !stats) return null;

  const added = useProgressStore.getState().reviews.filter((r) => r.courseId === courseId);
  return {
    ...course,
    instructor,
    stats: combineStats(
      stats,
      added.map((r) => r.rating),
    ),
  };
}

/** Internal: the course a lesson belongs to. A real playback API resolves this itself. */
export function findCourseIdByLesson(lessonId: string): string | null {
  const found = course.sections.some((s) => s.lessons.some((l) => l.lessonId === lessonId));
  return found ? course.courseId : null;
}
