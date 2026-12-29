import { CoursePlayer } from '@/components/player/CoursePlayer';

// The player sits in a layout so that the sidebar, the selected tab and the open
// chapters stay as they are when the lesson in the URL changes.
export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CoursePlayer />
      {children}
    </>
  );
}
