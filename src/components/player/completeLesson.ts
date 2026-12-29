import { toast } from 'sonner';
import { setLessonCompleted } from '@/services/progressService';

/** Marks a lesson complete from a button or checkbox, reporting a failure to the learner. */
export async function completeLesson(courseId: string, lessonId: string): Promise<void> {
  try {
    await setLessonCompleted(courseId, lessonId);
  } catch {
    toast.error('Could not save your progress. Please try again.');
  }
}
